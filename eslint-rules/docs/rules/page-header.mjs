import {
    LABELS,
    SOURCE_LANGUAGE,
    getDocsLanguage,
    isValidDate,
    parseTranslatedFrom,
    readHeader,
    splitRoles
} from '../shared.mjs';

// docs/write_page.md, section 1: every page starts with an h1 and a blockquote holding
// "Für:" + "Zuletzt geprüft:" (source language) or "For:" + "Translated from:" (translations).
const rule = {
    meta: {
        type: 'problem',
        docs: { description: 'Require the page header defined in docs/write_page.md' },
        messages: {
            missingTitle: 'A docs page must start with an h1 heading.',
            missingMeta: 'The h1 must be followed by a blockquote with the page header.',
            missingField: 'The page header is missing "**{{label}}**".',
            invalidDate:
                '"{{value}}" is not a valid date (expected YYYY-MM-DD or "{{notChecked}}").',
            unknownRole: 'Unknown role "{{role}}". Allowed: {{allowed}}.',
            duplicateRole: 'Role "{{role}}" is listed twice.',
            invalidTranslatedFrom: '"{{label}}" must be "[de/…](link), {{prefix}} YYYY-MM-DD".'
        }
    },
    create(context) {
        const lang = getDocsLanguage(context.filename);
        if (!lang) return {};
        const labels = LABELS[lang];
        const isSource = lang === SOURCE_LANGUAGE;

        return {
            root(root) {
                const { title, quote, fields } = readHeader(context.sourceCode, root);

                if (title?.type !== 'heading' || title.depth !== 1) {
                    context.report({ loc: root.position, messageId: 'missingTitle' });
                    return;
                }
                if (!quote) {
                    context.report({ loc: title.position, messageId: 'missingMeta' });
                    return;
                }

                const required = [labels.for, isSource ? labels.checked : labels.translatedFrom];
                for (const label of required) {
                    if (!fields.has(label)) {
                        context.report({
                            loc: quote.position,
                            messageId: 'missingField',
                            data: { label }
                        });
                    }
                }

                // "Alle Zielgruppen"/"All audiences" is a shorthand for every role and skips the
                // per-role check; the role list would otherwise reject it as an unknown role.
                const forValue = (fields.get(labels.for) ?? '').trim();
                const roles = forValue === labels.allAudiences ? [] : splitRoles(forValue);
                const seen = new Set();
                for (const role of roles) {
                    if (!labels.roles.includes(role)) {
                        context.report({
                            loc: quote.position,
                            messageId: 'unknownRole',
                            data: { role, allowed: labels.roles.join(' · ') }
                        });
                    }
                    if (seen.has(role)) {
                        context.report({
                            loc: quote.position,
                            messageId: 'duplicateRole',
                            data: { role }
                        });
                    }
                    seen.add(role);
                }

                if (isSource && fields.has(labels.checked)) {
                    const value = fields.get(labels.checked);
                    if (value !== labels.notChecked && !isValidDate(value)) {
                        context.report({
                            loc: quote.position,
                            messageId: 'invalidDate',
                            data: { value, notChecked: labels.notChecked }
                        });
                    }
                }

                if (!isSource && fields.has(labels.translatedFrom)) {
                    const parsed = parseTranslatedFrom(fields.get(labels.translatedFrom), lang);
                    if (!parsed || !isValidDate(parsed.date)) {
                        context.report({
                            loc: quote.position,
                            messageId: 'invalidTranslatedFrom',
                            data: {
                                label: labels.translatedFrom,
                                prefix: labels.translatedDatePrefix
                            }
                        });
                    }
                }
            }
        };
    }
};

export default rule;
