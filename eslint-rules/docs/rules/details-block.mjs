import { getDocsLanguage } from '../shared.mjs';

// docs/write_page.md, section 2.1: a <details> block has a non-empty <summary> and a blank line
// after </summary>. Without the blank line, CommonMark keeps the following lines inside the HTML
// block, and GitLab/GitHub show the Markdown in there as raw text.
const rule = {
    meta: {
        type: 'problem',
        docs: { description: 'Enforce a labelled, renderable <details> block' },
        messages: {
            missingSummary: 'A <details> block needs a <summary> with a label.',
            missingBlankLine:
                'Add a blank line after </summary>, otherwise the Markdown inside is not rendered.'
        }
    },
    create(context) {
        if (!getDocsLanguage(context.filename)) return {};

        return {
            html(node) {
                const summary = node.value.match(/<summary>([\s\S]*?)<\/summary>([\s\S]*)/i);
                if (!summary) {
                    if (/<details[\s>]/i.test(node.value)) {
                        context.report({ loc: node.position, messageId: 'missingSummary' });
                    }
                    return;
                }

                const [, label, rest] = summary;
                if (label.trim() === '') {
                    context.report({ loc: node.position, messageId: 'missingSummary' });
                }
                if (rest.trim() !== '') {
                    context.report({ loc: node.position, messageId: 'missingBlankLine' });
                }
            }
        };
    }
};

export default rule;
