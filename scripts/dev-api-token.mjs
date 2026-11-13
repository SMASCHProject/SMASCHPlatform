#!/usr/bin/env node
// Richtet das API-Token der Web-App für die lokale Entwicklung ein. `make cms` ruft das Skript auf,
// sobald das CMS läuft.
//
// - Gibt es code/web/.env noch nicht, legt es sie aus code/web/.env.example an.
// - Funktioniert das Token aus code/web/.env, bleibt alles, wie es ist.
// - Sonst legt es im CMS ein Token „Web-App (lokal)" an (oder erneuert es) und trägt es ein.
//
// Das Token ist vom Typ „Benutzerdefiniert" und darf genau die Aktionen, die Seiten ohne Anmeldung
// brauchen (siehe docs/de/10-entwicklung/berechtigungen.md#api-token). Nur für lokale Umgebungen.

import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CMS_ENV = process.env.CMS_ENV_FILE ?? join(root, 'code', 'cms', '.env');
const WEB_ENV = process.env.WEB_ENV_FILE ?? join(root, 'code', 'web', '.env');
const WEB_ENV_EXAMPLE = `${WEB_ENV}.example`;
const TOKEN_NAME = 'Web-App (lokal)';
const PERMISSIONS = [
    'plugin::users-permissions.auth.callback',
    'plugin::users-permissions.auth.register',
    'plugin::users-permissions.auth.forgotPassword',
    'plugin::users-permissions.auth.resetPassword',
    'plugin::users-permissions.auth.emailConfirmation',
    'plugin::users-permissions.auth.sendEmailConfirmation',
    'api::school.school.find',
    'api::imprint-text.imprint-text.find',
    'api::privacy-text.privacy-text.find'
];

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

/** Setzt eine Variable in einer .env-Datei und lässt alle anderen Zeilen unverändert. */
function writeEnvValue(file, key, value) {
    const lines = readFileSync(file, 'utf8').split('\n');
    const index = lines.findIndex((line) => line.match(new RegExp(`^\\s*${key}\\s*=`)));
    if (index === -1) lines.push(`${key}=${value}`);
    else lines[index] = `${key}=${value}`;
    writeFileSync(file, lines.join('\n'));
}

async function main() {
    const cmsEnv = readEnv(CMS_ENV);
    if (!existsSync(WEB_ENV)) {
        copyFileSync(WEB_ENV_EXAMPLE, WEB_ENV);
        console.log('   📄 code/web/.env aus der Vorlage angelegt');
    }
    const webEnv = readEnv(WEB_ENV);
    const base = (webEnv.STRAPI_BASE_URL ?? 'http://localhost:1339').replace(/\/$/, '');

    // Funktioniert das eingetragene Token schon? Das Impressum darf es immer lesen.
    if (webEnv.STRAPI_API_TOKEN) {
        const check = await fetch(`${base}/api/imprint-text`, {
            headers: { Authorization: `Bearer ${webEnv.STRAPI_API_TOKEN}` }
        });
        if (check.ok) {
            console.log('   🔑 API-Token der Web-App passt');
            return;
        }
    }

    const login = await fetch(`${base}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: process.env.ADMIN_EMAIL ?? cmsEnv.ADMIN_USER_MAIL,
            password: process.env.ADMIN_PASSWORD ?? cmsEnv.ADMIN_USER_PASSWORD
        })
    });
    if (!login.ok) {
        throw new Error(
            'Anmeldung im Strapi-Admin-Panel fehlgeschlagen. Stimmen ADMIN_USER_MAIL und ADMIN_USER_PASSWORD in code/cms/.env?'
        );
    }
    const { data } = await login.json();
    const admin = async (method, path, body) => {
        const res = await fetch(base + path, {
            method,
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.token}` },
            body: body && JSON.stringify(body)
        });
        const json = await res.json();
        if (!res.ok) throw new Error(`${method} ${path} → ${res.status}: ${json?.error?.message}`);
        return json.data;
    };

    // Ein Token zeigt Strapi nur einmal an. Gibt es unseres schon, wird es erneuert.
    const existing = (await admin('GET', '/admin/api-tokens')).find(
        ({ name }) => name === TOKEN_NAME
    );
    const token = existing
        ? await admin('POST', `/admin/api-tokens/${existing.id}/regenerate`)
        : await admin('POST', '/admin/api-tokens', {
              name: TOKEN_NAME,
              description: 'Für die lokale Web-App, angelegt von make cms',
              type: 'custom',
              lifespan: null,
              permissions: PERMISSIONS
          });

    writeEnvValue(WEB_ENV, 'STRAPI_API_TOKEN', token.accessKey);
    console.log(
        `   🔑 API-Token „${TOKEN_NAME}" ${existing ? 'erneuert' : 'angelegt'} und in code/web/.env eingetragen`
    );
}

main().catch((error) => {
    console.error(`   ⚠️  API-Token nicht eingerichtet: ${error.message}`);
    console.error(
        '      Von Hand geht es so: docs/de/10-entwicklung/cms-einrichten.md#api-token-für-die-web-app'
    );
    process.exit(1);
});
