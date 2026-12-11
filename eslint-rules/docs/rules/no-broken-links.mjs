import fs from 'node:fs';
import path from 'node:path';

import { readHeadingSlugs } from '../shared.mjs';

// Same-file anchors are checked by markdown/no-missing-link-fragments; this rule covers links
// to other files and the anchors inside them.
const EXTERNAL = /^([a-z][a-z0-9+.-]*:|\/\/)/i;

const rule = {
    meta: {
        type: 'problem',
        docs: { description: 'Disallow relative links to missing files or headings' },
        messages: {
            missingTarget: 'Link target "{{target}}" does not exist.',
            missingFragment: 'Heading "#{{fragment}}" does not exist in "{{target}}".',
            absolutePath: 'Use a relative link instead of "{{url}}".'
        }
    },
    create(context) {
        const slugCache = new Map();
        const dir = path.dirname(context.filename);

        function check(node) {
            const { url } = node;
            if (!url || url.startsWith('#') || EXTERNAL.test(url)) return;
            if (url.startsWith('/')) {
                context.report({ loc: node.position, messageId: 'absolutePath', data: { url } });
                return;
            }

            const [rawPath, fragment] = url.split('#');
            const target = decodeURIComponent(rawPath.split('?')[0]);
            let file = path.resolve(dir, target);

            if (!fs.existsSync(file)) {
                context.report({
                    loc: node.position,
                    messageId: 'missingTarget',
                    data: { target }
                });
                return;
            }
            if (!fragment) return;

            if (fs.statSync(file).isDirectory()) file = path.join(file, 'README.md');
            if (!file.endsWith('.md') || !fs.existsSync(file)) return;

            if (!slugCache.has(file)) slugCache.set(file, readHeadingSlugs(file));
            if (!slugCache.get(file).has(decodeURIComponent(fragment).toLowerCase())) {
                context.report({
                    loc: node.position,
                    messageId: 'missingFragment',
                    data: { fragment, target }
                });
            }
        }

        return { link: check, image: check, definition: check };
    }
};

export default rule;
