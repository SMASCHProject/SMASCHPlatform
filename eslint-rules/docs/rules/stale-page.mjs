import path from 'node:path';

import {
    LABELS,
    SOURCE_LANGUAGE,
    getDocsLanguage,
    isValidDate,
    parseTranslatedFrom,
    readCheckedDateFromFile,
    readHeader
} from '../shared.mjs';

const DAY_MS = 24 * 60 * 60 * 1000;

// docs/write_doc.md, section 5: a source page whose "Zuletzt geprüft" date is old has probably
// drifted from the code; a translation based on an older source date is out of date.
const rule = {
    meta: {
        type: 'suggestion',
        docs: { description: 'Warn about pages that have not been checked against the code' },
        schema: [
            {
                type: 'object',
                properties: { maxAgeDays: { type: 'integer', minimum: 1 } },
                additionalProperties: false
            }
        ],
        defaultOptions: [{ maxAgeDays: 365 }],
        messages: {
            stale: 'Last checked {{days}} days ago ({{date}}). Check the page against the code and update the date.',
            notChecked: 'This page has not been checked against the code yet.',
            outdatedTranslation:
                'The source page was checked on {{source}}, this translation is based on {{translated}}.'
        }
    },
    create(context) {
        const lang = getDocsLanguage(context.filename);
        if (!lang) return {};
        const [{ maxAgeDays }] = context.options;
        const labels = LABELS[lang];

        return {
            root(root) {
                const { quote, fields } = readHeader(context.sourceCode, root);
                if (!quote) return;

                if (lang === SOURCE_LANGUAGE) {
                    const date = fields.get(labels.checked);
                    if (date === labels.notChecked) {
                        context.report({ loc: quote.position, messageId: 'notChecked' });
                        return;
                    }
                    if (!date || !isValidDate(date)) return;
                    const days = Math.floor((Date.now() - Date.parse(date)) / DAY_MS);
                    if (days > maxAgeDays) {
                        context.report({
                            loc: quote.position,
                            messageId: 'stale',
                            data: { days: String(days), date }
                        });
                    }
                    return;
                }

                const parsed = parseTranslatedFrom(fields.get(labels.translatedFrom) ?? '', lang);
                if (!parsed) return;
                const source = readCheckedDateFromFile(
                    path.resolve(path.dirname(context.filename), decodeURIComponent(parsed.link))
                );
                if (source && source > parsed.date) {
                    context.report({
                        loc: quote.position,
                        messageId: 'outdatedTranslation',
                        data: { source, translated: parsed.date }
                    });
                }
            }
        };
    }
};

export default rule;
