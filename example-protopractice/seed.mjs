#!/usr/bin/env node
// Spielt die Beispieldaten aus data/ in ein laufendes SMASCH-CMS ein: zwei Partner, vier
// Einzelmitglieder mit Fachgebieten und Sprachen, zwei Projektvorlagen (de/en) und ein
// gestartetes Projekt mit ersten Einträgen. Kontakt und FAQ kommen mit ADD_MOCK_DATA=true aus
// dem CMS selbst (code/cms/src/seed/mock/).
//
// Aufruf von der Wurzel des Repositorys:  make example   (oder: node example-protopractice/seed.mjs)
//
// Das Skript spricht nur über HTTP mit dem CMS und nutzt dieselben Wege wie das
// Strapi-Admin-Panel (Partner, Konten, Vorlagen) und die Web-App (Projekt, Einträge). Es ändert
// nichts am Code des CMS. Was schon da ist, überspringt es; ein zweiter Lauf schadet nicht.
//
// Konfiguration über Umgebungsvariablen, sonst aus code/cms/.env:
//   STRAPI_URL        Adresse des CMS            (Standard: http://localhost:1339)
//   ADMIN_EMAIL       Konto im Admin-Panel        (Standard: ADMIN_USER_MAIL aus code/cms/.env)
//   ADMIN_PASSWORD    Passwort dazu               (Standard: ADMIN_USER_PASSWORD aus code/cms/.env)
//
// Nur für lokale Umgebungen. Alle Konten teilen sich ein öffentlich bekanntes Passwort.

import { readFileSync, existsSync } from 'node:fs';
import { basename } from 'node:path';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const readJson = (name) => JSON.parse(readFileSync(join(here, 'data', name), 'utf8'));

const LOCALES = ['de', 'en'];
const SOURCE_LOCALE = 'de';
const CM = '/content-manager/collection-types';
const UID = {
    school: 'api::school.school',
    user: 'plugin::users-permissions.user',
    tab: 'api::tab.tab',
    template: 'api::pp-template.pp-template',
    project: 'api::protopractic.protopractic',
    subject: 'api::subject.subject',
    language: 'api::language.language'
};

// --- Konfiguration --------------------------------------------------------------------------

function readEnv(file) {
    if (!existsSync(file)) return {};
    return Object.fromEntries(
        readFileSync(file, 'utf8')
            .split('\n')
            .map((line) => line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/))
            .filter(Boolean)
            .map(([, key, value]) => [key, value.replace(/^["']|["']$/g, '')])
    );
}

const cmsEnv = readEnv(join(here, '..', 'code', 'cms', '.env'));
const BASE = (process.env.STRAPI_URL ?? 'http://localhost:1339').replace(/\/$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? cmsEnv.ADMIN_USER_MAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? cmsEnv.ADMIN_USER_PASSWORD;

// --- HTTP ----------------------------------------------------------------------------------

async function request(method, path, { token, body } = {}) {
    const res = await fetch(BASE + path, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: body === undefined ? undefined : JSON.stringify(body)
    });
    const text = await res.text();
    const json = text ? JSON.parse(text) : null;
    if (!res.ok) {
        const message = json?.error?.message ?? text;
        throw new Error(`${method} ${path} → ${res.status}: ${message}`);
    }
    return json;
}

let adminToken;
const admin = (method, path, body) => request(method, path, { token: adminToken, body });

const userTokens = new Map();
async function loginAs(identifier, password) {
    if (!userTokens.has(identifier)) {
        const { jwt, user } = await request('POST', '/api/auth/local', {
            body: { identifier, password }
        });
        userTokens.set(identifier, { jwt, user });
    }
    return userTokens.get(identifier);
}

// --- Hilfen --------------------------------------------------------------------------------

/** Ersetzt jedes `{ de, en }` durch den Text der Sprache. */
function localize(value, locale) {
    if (Array.isArray(value)) return value.map((item) => localize(item, locale));
    if (value && typeof value === 'object') {
        const keys = Object.keys(value);
        if (keys.length > 0 && keys.every((key) => LOCALES.includes(key))) {
            return value[locale] ?? value[SOURCE_LOCALE];
        }
        return Object.fromEntries(keys.map((key) => [key, localize(value[key], locale)]));
    }
    return value;
}

/** Text, den Menschen auf der Plattform schreiben (Komponente `user-generated-content`). */
const ugc = (text) => ({ text, lang: 'DE' });

const connect = (rows) => ({ connect: rows.map(({ id, documentId }) => ({ id, documentId })) });

async function findAll(uid, query = '') {
    const res = await admin('GET', `${CM}/${uid}?page=1&pageSize=100${query}`);
    return res.results;
}

const log = (message) => console.log(`  ${message}`);

// --- Partner und Konten ----------------------------------------------------------------------

async function seedPartners({ partners, tandems }) {
    console.log('Partner');
    const existing = await findAll(UID.school);
    const byKey = {};

    for (const partner of partners) {
        const found = existing.find(({ name }) => name === partner.name);
        if (found) {
            log(`${partner.name}: schon vorhanden`);
            byKey[partner.key] = found;
            continue;
        }
        const { key, interests, motivation, vision, ...fields } = partner;
        const { data } = await admin('POST', `${CM}/${UID.school}`, {
            ...fields,
            interests: ugc(interests),
            motivation: ugc(motivation),
            vision: ugc(vision)
        });
        byKey[key] = data;
        log(`${partner.name}: angelegt`);
    }

    for (const [a, b] of tandems) {
        // Die Verbindung gilt nur in eine Richtung, deshalb bei beiden Partnern.
        for (const [from, to] of [
            [a, b],
            [b, a]
        ]) {
            const current = await admin(
                'GET',
                `/content-manager/relations/${UID.school}/${byKey[from].documentId}/tandemSchools`
            );
            if (current.results.some(({ documentId }) => documentId === byKey[to].documentId)) {
                continue;
            }
            await admin('PUT', `${CM}/${UID.school}/${byKey[from].documentId}`, {
                tandemSchools: connect([byKey[to]])
            });
        }
        log(`${byKey[a].name} und ${byKey[b].name}: als Tandempartner verbunden`);
    }
    return byKey;
}

async function seedPeople({ people, password }, partnersByKey) {
    console.log('Einzelmitglieder');
    const roles = await admin('GET', '/users-permissions/roles');
    const authenticated = roles.roles.find(({ type }) => type === 'authenticated');
    const existing = await findAll(UID.user);
    // Fachgebiete und Sprachen legt das CMS beim Start selbst an; hier werden sie nur zugeordnet.
    const subjects = await findAll(UID.subject, `&locale=${SOURCE_LOCALE}`);
    const languages = await findAll(UID.language, `&locale=${SOURCE_LOCALE}`);
    const byName = (rows, names) =>
        names.map((name) => {
            const row = rows.find((candidate) => candidate.name === name);
            if (!row) throw new Error(`„${name}" gibt es im CMS nicht`);
            return row;
        });
    const byKey = {};

    for (const person of people) {
        const found = existing.find(({ email }) => email === person.email);
        if (found) {
            log(`${person.email}: schon vorhanden`);
            byKey[person.key] = found;
            continue;
        }
        const {
            key,
            partner,
            job,
            additionalRole,
            interests,
            subjects: subjectNames = [],
            spokenLanguages: languageNames = [],
            ...fields
        } = person;
        // Für Konten antwortet das Admin-Panel ohne die Hülle `data`.
        const response = await admin('POST', `${CM}/${UID.user}`, {
            ...fields,
            username: person.email,
            password,
            provider: 'local',
            confirmed: true,
            blocked: false,
            accountType: 'teacher',
            hasSeenWelcome: true,
            profileVisibility: 'school_and_tandem',
            allowedToContact: 'school_and_tandem',
            role: connect([authenticated]),
            school: connect([partnersByKey[partner]]),
            subjects: connect(byName(subjects, subjectNames)),
            spokenLanguages: connect(byName(languages, languageNames)),
            job: ugc(job),
            additionalRole: ugc(additionalRole),
            interests: ugc(interests)
        });
        const data = response.data ?? response;
        // Die Antwort enthält die E-Mail-Adresse nicht; sie wird später zum Anmelden gebraucht.
        byKey[key] = { id: data.id, documentId: data.documentId, email: person.email };
        log(`${person.email}: angelegt`);
    }
    return byKey;
}

// --- Dateien ---------------------------------------------------------------------------------

const uploaded = new Map();

/** Lädt eine Datei aus data/media/ in die Medienbibliothek, einmal pro Name. Gibt ihre id zurück. */
async function uploadFile(name) {
    if (uploaded.has(name)) return uploaded.get(name);
    const existing = await admin(
        'GET',
        `/upload/files?filters[name][$eq]=${encodeURIComponent(name)}&pageSize=1`
    );
    const found = (existing.results ?? existing)[0];
    if (found) {
        uploaded.set(name, found.id);
        return found.id;
    }
    const form = new FormData();
    form.append(
        'files',
        new Blob([readFileSync(join(here, 'data', 'media', name))]),
        basename(name)
    );
    const res = await fetch(`${BASE}/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: form
    });
    if (!res.ok) throw new Error(`Hochladen von ${name} → ${res.status}: ${await res.text()}`);
    const [file] = await res.json();
    uploaded.set(name, file.id);
    log(`${name}: hochgeladen`);
    return file.id;
}

/** Ersetzt jedes `{ "$file": "<name>" }` durch die id der hochgeladenen Datei. */
async function resolveFiles(value) {
    if (Array.isArray(value)) return Promise.all(value.map(resolveFiles));
    if (value && typeof value === 'object') {
        if (typeof value.$file === 'string') return uploadFile(value.$file);
        const entries = await Promise.all(
            Object.entries(value).map(async ([key, item]) => [key, await resolveFiles(item)])
        );
        return Object.fromEntries(entries);
    }
    return value;
}

// --- Projektvorlagen -------------------------------------------------------------------------

// So setzt auch das Admin-Panel einen neuen Container: beide Partner sehen und schreiben,
// niemand muss etwas bestätigen. Die Vorlage nennt nur, was davon abweicht.
const DEFAULT_SETTINGS = {
    isVisibleSchool1: true,
    isEditableSchool1: true,
    isVisibleSchool2: true,
    isEditableSchool2: true,
    isAdminConfirm: false
};
const CONTAINERS_WITH_SETTINGS = ['postContainer', 'postItContainer', 'questionsContainer'];

function withDefaultSettings(block) {
    const result = { ...block };
    for (const field of CONTAINERS_WITH_SETTINGS) {
        if (!result[field]) continue;
        result[field] = result[field].map((container) => ({
            ...container,
            settings: { ...DEFAULT_SETTINGS, ...container.settings }
        }));
    }
    return result;
}

/** Legt einen Tab mit seinen Untertabs in allen Sprachen an. Gibt die Zeilen je Sprache zurück. */
async function createTab(tab) {
    const subtabs = [];
    for (const subtab of tab.subtabs ?? []) subtabs.push(await createTab(subtab));

    const rows = {};
    let documentId;
    for (const locale of LOCALES) {
        const { subtabs: _ignored, content, ...fields } = await resolveFiles(localize(tab, locale));
        const body = {
            ...fields,
            content: content.map(withDefaultSettings),
            ...(subtabs.length > 0 ? { subtabs: connect(subtabs.map((sub) => sub[locale])) } : {})
        };
        const { data } = documentId
            ? await admin('PUT', `${CM}/${UID.tab}/${documentId}?locale=${locale}`, body)
            : await admin('POST', `${CM}/${UID.tab}?locale=${locale}`, body);
        documentId = data.documentId;
        rows[locale] = data;
    }
    return rows;
}

async function seedTemplate(file) {
    const template = readJson(file);
    const existing = await findAll(UID.template, `&locale=${SOURCE_LOCALE}`);
    const found = existing.find(({ identifier }) => identifier === template.identifier);
    if (found) {
        log(`${template.identifier}: schon vorhanden`);
        return found;
    }

    const tabs = [];
    for (const tab of template.tabs) tabs.push(await createTab(tab));

    let documentId;
    for (const locale of LOCALES) {
        const body = {
            identifier: template.identifier,
            name: localize(template.name, locale),
            tabs: connect(tabs.map((tab) => tab[locale]))
        };
        const { data } = documentId
            ? await admin('PUT', `${CM}/${UID.template}/${documentId}?locale=${locale}`, body)
            : await admin('POST', `${CM}/${UID.template}?locale=${locale}`, body);
        documentId = data.documentId;
        await admin(
            'POST',
            `${CM}/${UID.template}/${documentId}/actions/publish?locale=${locale}`,
            body
        );
    }
    log(`${template.identifier}: angelegt und veröffentlicht (${template.tabs.length} Tabs)`);
    return { documentId, identifier: template.identifier };
}

// --- Beispielprojekt -------------------------------------------------------------------------

const set = (rows) => ({ set: rows.map(({ id }) => String(id)) });

async function readProjectTabs(projectDocumentId) {
    const relation = await admin(
        'GET',
        `/content-manager/relations/${UID.project}/${projectDocumentId}/tabs?pageSize=100`
    );
    return Promise.all(
        relation.results.map(async ({ documentId }) => {
            const { data } = await admin(
                'GET',
                `${CM}/${UID.tab}/${documentId}?locale=${SOURCE_LOCALE}`
            );
            return data;
        })
    );
}

/** Die Kopie eines Tabs trägt den Code des Vorlagen-Tabs: `<Projekttitel>_<Code>_<Zufall>`. */
function idsFor(entry, tabs) {
    const tab = tabs.find(({ identifier }) => identifier.includes(`_${entry.tab}_`));
    if (!tab) throw new Error(`Tab ${entry.tab} gibt es im Projekt nicht`);
    const block = tab.content[entry.block];
    const containers = block.postContainer ?? block.postItContainer ?? block.meetingContainer;
    const container = containers[entry.container];
    const section = (container.postSections ?? container.postItSections ?? [])[0];
    const post = entry.post === undefined ? undefined : section.posts[entry.post];
    return {
        locale: SOURCE_LOCALE,
        tabId: tab.documentId,
        bbId: block.id,
        containerId: container.id,
        ...(section ? { sectionId: section.id } : {}),
        ...(post ? { postId: post.id } : {})
    };
}

function isoDateInDays(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
}

async function addEntry(entry, ids, author) {
    const auth = { token: author.jwt };
    switch (entry.type) {
        case 'post':
            return request('POST', '/api/building-block/add-post', {
                ...auth,
                body: {
                    ...ids,
                    post: {
                        postTitle: ugc(entry.title),
                        postText: ugc(entry.text),
                        links: '',
                        media: [],
                        isApproved: true
                    }
                }
            });
        case 'postit':
            return request('POST', '/api/building-block/add-postit', {
                ...auth,
                body: { ...ids, postit: ugc(entry.text), isApproved: true }
            });
        case 'meeting':
            return request('POST', '/api/building-block/add-meeting', {
                ...auth,
                body: {
                    ...ids,
                    meeting: {
                        meetingTitle: ugc(entry.title),
                        meetingDescription: ugc(entry.description),
                        additionalInformation: ugc(''),
                        meetingType: 'online',
                        meetingLink: entry.link,
                        date: isoDateInDays(entry.inDays),
                        startTime: `${entry.startTime}:00.000`,
                        endTime: `${entry.endTime}:00.000`,
                        creator: { set: [author.user.id] }
                    }
                }
            });
        case 'comment':
            return request('POST', '/api/building-block/add-comment', {
                ...auth,
                body: { ...ids, comment: ugc(entry.text) }
            });
        default:
            throw new Error(`Unbekannte Art von Eintrag: ${entry.type}`);
    }
}

/** Ein Einzelmitglied bestätigt das Post-it, das gerade angelegt wurde (das letzte im Abschnitt). */
async function approveLastPostIt(ids, section, moderator) {
    const postIt = section.post_its.at(-1);
    await request('PUT', '/api/building-block/approve-postit', {
        token: moderator.jwt,
        body: { ...ids, postItId: postIt.id }
    });
}

async function seedProject(file, { partners, people, password, templates }) {
    const project = readJson(file);
    const existing = await findAll(UID.project);
    if (existing.some((row) => row.base?.title === project.title)) {
        log(`${project.title}: schon vorhanden`);
        return;
    }

    const template = templates[project.template];
    const creator = await loginAs(people[project.createdBy].email, password);
    const members1 = project.members1.map((key) => people[key]);
    const members2 = project.members2.map((key) => people[key]);

    const created = await request('POST', '/api/protopractics', {
        token: creator.jwt,
        body: {
            base: {
                title: project.title,
                // Wie in der Web-App: wer anlegt und das erste Mitglied des Tandempartners.
                owners: set([creator.user, members2[0]]),
                members: set([...members1, ...members2]),
                schools: set([partners[project.partner1], partners[project.partner2]])
            },
            template: template.documentId,
            templateIdentifier: template.identifier,
            groupAccounts: project.groupAccounts.map(({ groupname, partner }) => ({
                groupname,
                password,
                school: set([partners[partner]])
            }))
        }
    });
    const projectDocumentId = created.documentId ?? created.data?.documentId;
    log(
        `${project.title}: gestartet, Gruppenkonten ${project.groupAccounts.map((g) => g.groupname).join(', ')}`
    );

    const tabs = await readProjectTabs(projectDocumentId);
    const keyOf = (by) => people[by]?.email ?? by;
    for (const entry of project.entries ?? []) {
        const author = await loginAs(keyOf(entry.by), password);
        // Ein Kommentar braucht die id eines Beitrags, der erst in diesem Lauf entstanden ist.
        const currentTabs =
            entry.type === 'comment' ? await readProjectTabs(projectDocumentId) : tabs;
        const ids = idsFor(entry, currentTabs);
        const result = await addEntry(entry, ids, author);
        if (entry.approvedBy) {
            await approveLastPostIt(ids, result, await loginAs(keyOf(entry.approvedBy), password));
        }
    }
    if (project.entries?.length) log(`${project.entries.length} Einträge geschrieben`);
}

// --- Ablauf --------------------------------------------------------------------------------

async function main() {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
        throw new Error(
            'Kein Konto für das Admin-Panel gefunden. Setz ADMIN_EMAIL und ADMIN_PASSWORD oder trag ADMIN_USER_MAIL und ADMIN_USER_PASSWORD in code/cms/.env ein.'
        );
    }
    console.log(`🌱 Beispieldaten für ${BASE}`);
    ({
        data: { token: adminToken }
    } = await request('POST', '/admin/login', {
        body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD }
    }));

    const base = readJson('partners.json');
    const partners = await seedPartners(base);
    const people = await seedPeople(base, partners);

    console.log('Projektvorlagen');
    const templates = {};
    for (const file of ['das-gartenprojekt.json', 'die-pflanzenpost.json', 'alle-bausteine.json']) {
        const template = await seedTemplate(file);
        templates[template.identifier] = template;
    }

    console.log('Beispielprojekte');
    for (const file of [
        'projekt-unser-gartenprojekt.json',
        'projekt-bausteine-ausprobieren.json'
    ]) {
        await seedProject(file, { partners, people, password: base.password, templates });
    }

    const webUrl =
        readEnv(join(here, '..', 'code', 'web', '.env')).NEXTAUTH_URL ?? 'http://localhost:3001';
    // Läuft die Web-App schon? Wenn nicht, zuerst auf „make web" verweisen.
    const webRunning = await fetch(webUrl, { signal: AbortSignal.timeout(3000) })
        .then(() => true)
        .catch(() => false);
    const start = webRunning
        ? `   🔑 Öffne ${webUrl} und melde dich an:`
        : `   🌱 Starte jetzt die Web-App mit „make web“.\n   🔑 Sobald dort „Ready“ steht, öffne ${webUrl} und melde dich an:`;
    console.log(`
🌻 Fertig! Die Beispieldaten sind da.
${start}
      Einzelaccount:  ${base.people[0].email}  Passwort: ${base.password}
      Gruppenaccount: Beetbande                Passwort: ${base.password}
   🪴 Im Projekt „Unser Gartenprojekt" wartet im Tab „Planen" ein Post-it auf deine Bestätigung.
`);
}

main().catch((error) => {
    console.error(`\n⚠️  Abgebrochen: ${error.message}`);
    if (process.env.DEBUG) console.error(error.stack);
    if (error.cause?.code === 'ECONNREFUSED') {
        console.error(`👉 Läuft das CMS unter ${BASE}? Starte es mit „make cms".`);
    }
    process.exit(1);
});
