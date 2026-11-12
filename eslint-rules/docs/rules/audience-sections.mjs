import { LABELS, getDocsLanguage, nodeText } from '../shared.mjs';

// docs/write_doc.md, section 4: audience sections are optional; if a page uses them, they carry a known name. An empty
// section is left out instead of kept as a bare heading.
const rule = {
    meta: {
        type: 'problem',
        docs: { description: 'Audience sections, if present, are known and non-empty' },
        messages: {
            unknownSection: 'Unknown audience section "{{text}}". Allowed: {{allowed}}.',
            emptySection: 'Section "{{text}}" is empty. Leave it out instead.'
        }
    },
    create(context) {
        const lang = getDocsLanguage(context.filename);
        if (!lang) return {};
        const { sections, sectionPrefix } = LABELS[lang];

        return {
            root(root) {
                root.children.forEach((node, i) => {
                    if (node.type !== 'heading' || node.depth !== 2) return;
                    const text = nodeText(node).trim();
                    if (!text.startsWith(sectionPrefix)) return;

                    const index = sections.indexOf(text);
                    if (index === -1) {
                        context.report({
                            loc: node.position,
                            messageId: 'unknownSection',
                            data: { text, allowed: sections.join(', ') }
                        });
                        return;
                    }

                    const next = root.children[i + 1];
                    if (!next || (next.type === 'heading' && next.depth <= 2)) {
                        context.report({
                            loc: node.position,
                            messageId: 'emptySection',
                            data: { text }
                        });
                    }
                });
            }
        };
    }
};

export default rule;
