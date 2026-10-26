import { LABELS, getDocsLanguage, nodeText } from '../shared.mjs';

// docs/write_page.md, section 2: audience sections are h2 headings in a fixed order, and an empty
// section is left out instead of kept as a bare heading.
const rule = {
    meta: {
        type: 'problem',
        docs: { description: 'Enforce known, ordered, non-empty audience sections' },
        messages: {
            unknownSection: 'Unknown audience section "{{text}}". Allowed: {{allowed}}.',
            wrongOrder: '"{{text}}" must come before "{{previous}}".',
            emptySection: 'Section "{{text}}" is empty. Leave it out instead.'
        }
    },
    create(context) {
        const lang = getDocsLanguage(context.filename);
        if (!lang) return {};
        const { sections, sectionPrefix } = LABELS[lang];

        return {
            root(root) {
                let lastIndex = -1;
                let lastText;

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
                    if (index <= lastIndex) {
                        context.report({
                            loc: node.position,
                            messageId: 'wrongOrder',
                            data: { text, previous: lastText }
                        });
                    }
                    lastIndex = index;
                    lastText = text;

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
