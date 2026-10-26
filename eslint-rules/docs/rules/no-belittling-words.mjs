import { LABELS, getDocsLanguage } from '../shared.mjs';

// docs/write_page.md, section 5: words like "einfach" tell readers that their struggle is their own
// fault. Only prose is checked; inline code and code blocks are separate node types.
const rule = {
    meta: {
        type: 'suggestion',
        docs: { description: 'Disallow words that belittle the reader' },
        messages: {
            belittling: 'Avoid "{{word}}" — what is easy for you may not be easy for the reader.'
        }
    },
    create(context) {
        const lang = getDocsLanguage(context.filename);
        if (!lang) return {};
        const words = LABELS[lang].belittlingWords.join('|');
        const pattern = new RegExp(`(?<!\\p{L})(${words})(?!\\p{L})`, 'giu');

        return {
            text(node) {
                for (const match of node.value.matchAll(pattern)) {
                    context.report({
                        loc: node.position,
                        messageId: 'belittling',
                        data: { word: match[1] }
                    });
                }
            }
        };
    }
};

export default rule;
