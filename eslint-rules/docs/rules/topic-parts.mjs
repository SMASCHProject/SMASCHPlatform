import {
    LABELS,
    getDocsLanguage,
    isDevChapter,
    nodeText,
    readHeader,
    splitRoles
} from '../shared.mjs';

// docs/write_page.md, section 2.1: an optional role line ("_For: …_") right below a topic heading
// may only name roles from the page header. The short intro quote is a guideline, not checked here.
// Topics are h3 headings in the user and operator sections, or h2 headings on 10-entwicklung pages.
const rule = {
    meta: {
        type: 'problem',
        docs: { description: 'Check the parts of a topic defined in docs/write_page.md' },
        messages: {
            roleNotInHeader: 'Role "{{role}}" is not listed in the page header.'
        }
    },
    create(context) {
        const lang = getDocsLanguage(context.filename);
        if (!lang) return {};
        const labels = LABELS[lang];
        const devChapter = isDevChapter(context.filename);
        const skipped = [
            ...labels.devHeadings,
            ...labels.readmeHeadings,
            labels.seeAlso,
            ...(labels.todo ? [labels.todo] : [])
        ];

        function isTopic(heading, section) {
            const text = nodeText(heading).trim();
            if (devChapter) {
                return (
                    heading.depth === 2 &&
                    !skipped.includes(text) &&
                    !text.startsWith(labels.recipePrefix)
                );
            }
            // Only the user and operator sections use the topic structure; developers get fixed blocks.
            return heading.depth === 3 && (section === 0 || section === 1);
        }

        function checkRoleLine(paragraph, headerRoles) {
            const [only] = paragraph.children;
            if (paragraph.children.length !== 1 || only.type !== 'emphasis') return;
            const text = nodeText(only).trim();
            if (!text.startsWith(labels.roleLinePrefix)) return;

            for (const role of splitRoles(text.slice(labels.roleLinePrefix.length))) {
                if (!headerRoles.includes(role)) {
                    context.report({
                        loc: paragraph.position,
                        messageId: 'roleNotInHeader',
                        data: { role }
                    });
                }
            }
        }

        return {
            root(root) {
                const { fields } = readHeader(context.sourceCode, root);
                // "Alle Zielgruppen"/"All audiences" stands for every role, so a page with that
                // header puts no restriction on the roles its topic role lines may name.
                const forValue = (fields.get(labels.for) ?? '').trim();
                if (forValue === labels.allAudiences) return;
                const headerRoles = splitRoles(forValue);
                let section = -1;

                root.children.forEach((node, i) => {
                    if (node.type !== 'heading') return;
                    if (node.depth <= 2 && !devChapter) {
                        section = labels.sections.indexOf(nodeText(node).trim());
                    }
                    if (!isTopic(node, section)) return;

                    const next = root.children[i + 1];
                    if (next?.type === 'paragraph') checkRoleLine(next, headerRoles);
                });
            }
        };
    }
};

export default rule;
