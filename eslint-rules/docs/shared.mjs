// Shared helpers for the docs lint rules. The format they enforce is defined in docs/write_page.md;
// every label below must match the "Feste Bezeichnungen" table there.

import fs from 'node:fs';
import path from 'node:path';

/** docs/de is written first; every other language is a translation of it. */
export const SOURCE_LANGUAGE = 'de';

export const LABELS = {
    de: {
        for: 'Für:',
        checked: 'Zuletzt geprüft:',
        notChecked: 'noch nicht geprüft',
        roles: [
            'Einzelmitglieder',
            'Teilnehmer:innen',
            'Admins & Redaktion',
            'Betreiber:innen',
            'Entwickler:innen'
        ],
        allAudiences: 'Alle Zielgruppen',
        sections: ['Für Nutzer:innen', 'Für Betreiber:innen', 'Für Entwickler:innen'],
        sectionPrefix: 'Für ',
        roleLinePrefix: 'Für:',
        devHeadings: ['Wo liegt der Code?', 'Fallen', 'KI-Prompts'],
        recipePrefix: 'Rezept:',
        readmeHeadings: ['Seiten in diesem Kapitel', 'Hier anfangen'],
        seeAlso: 'Siehe auch',
        // Open items before the release; only source pages carry this section.
        todo: 'TODO',
        belittlingWords: ['einfach', 'natürlich', 'offensichtlich', 'selbstverständlich']
    },
    en: {
        for: 'For:',
        translatedFrom: 'Translated from:',
        translatedDatePrefix: 'as of',
        roles: ['Members', 'Participants', 'Admins & editors', 'Operators', 'Developers'],
        allAudiences: 'All audiences',
        sections: ['For users', 'For operators', 'For developers'],
        sectionPrefix: 'For ',
        roleLinePrefix: 'For:',
        devHeadings: ['Where is the code?', 'Pitfalls', 'AI prompts'],
        recipePrefix: 'Recipe:',
        readmeHeadings: ['Pages in this chapter', 'Start here'],
        seeAlso: 'See also',
        belittlingWords: ['simply', 'just', 'obviously', 'of course']
    }
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const toPosix = (filename) => filename.split(path.sep).join('/');

/** Returns 'de' or 'en' for files under docs/de or docs/en, otherwise null. */
export function getDocsLanguage(filename) {
    const match = toPosix(filename).match(/\/docs\/(de|en)\//);
    return match ? match[1] : null;
}

/** Pages in 10-entwicklung have no audience sections; their topics are h2 headings. */
export function isDevChapter(filename) {
    return /\/docs\/(de|en)\/10-entwicklung\//.test(toPosix(filename));
}

/** Plain text of an mdast node, without any markup. */
export function nodeText(node) {
    if (typeof node.value === 'string') return node.value;
    return (node.children ?? []).map(nodeText).join('');
}

export function isValidDate(value) {
    if (!DATE_PATTERN.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/**
 * Reads the page header: the h1 and the blockquote right after it. Each blockquote line has the
 * form `**Label** value`; the result maps the label (e.g. "Für:") to its value and line node.
 */
export function readHeader(sourceCode, root) {
    const [title, quote] = root.children;
    const fields = new Map();
    if (quote?.type !== 'blockquote') return { title, quote: undefined, fields };

    const raw = sourceCode.text.slice(quote.position.start.offset, quote.position.end.offset);
    for (const line of raw.split('\n')) {
        const match = line.replace(/^>\s?/, '').match(/^\*\*([^*]+)\*\*\s*(.*)$/);
        if (match) fields.set(match[1].trim(), match[2].trim());
    }
    return { title, quote, fields };
}

/** Splits a role list like "Teachers · Admins & editors" or "Teachers, Pupil groups". */
export function splitRoles(value) {
    return value
        .split(/[·,]/)
        .map((role) => role.trim())
        .filter(Boolean);
}

/**
 * Parses a translation's "translated from" value,
 * e.g. "[de/x.md](../../de/x.md), as of 2026-10-14",
 * into the linked source path and the source date the translation is based on.
 */
export function parseTranslatedFrom(value, lang) {
    const prefix = LABELS[lang].translatedDatePrefix;
    const match = value.match(
        new RegExp(`^\\[[^\\]]+\\]\\(([^)#]+)[^)]*\\),\\s*${prefix}\\s+(\\S+)$`)
    );
    return match ? { link: match[1], date: match[2] } : undefined;
}

/** Reads the "Zuletzt geprüft" date of a source-language page straight from disk. */
export function readCheckedDateFromFile(file) {
    if (!fs.existsSync(file)) return undefined;
    const label = LABELS[SOURCE_LANGUAGE].checked;
    const match = fs
        .readFileSync(file, 'utf8')
        .match(new RegExp(`\\*\\*${label}\\*\\*\\s*(\\d{4}-\\d{2}-\\d{2})`));
    return match?.[1];
}

/** Heading anchors as GitLab/GitHub generate them, read from a Markdown file on disk. */
export function readHeadingSlugs(file) {
    const slugs = new Set();
    const seen = new Map();
    let fence;

    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
        const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
        if (fenceMatch) {
            if (!fence) fence = fenceMatch[1];
            else if (fenceMatch[1].startsWith(fence)) fence = undefined;
            continue;
        }
        if (fence) continue;

        const heading = line.match(/^#{1,6}\s+(.*?)\s*#*\s*$/);
        if (!heading) continue;

        const base = slugify(heading[1]);
        const count = seen.get(base) ?? 0;
        seen.set(base, count + 1);
        slugs.add(count === 0 ? base : `${base}-${count}`);
    }
    return slugs;
}

function slugify(headingSource) {
    return headingSource
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/[*`]/g, '')
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}_\- ]/gu, '')
        .replace(/ /g, '-');
}
