'use strict';

const path = require('path');

/**
 * The container image installs dependencies one level above the project root
 * (`npm ci` runs in /opt/, the app lives in /opt/app), so node_modules ends up
 * outside Vite's root. Vite then refuses to serve CSS shipped by dependencies
 * — prismjs and highlight.js in particular — with a 403, which makes the
 * dynamic import of the content-manager's EditViewPage fail as a whole.
 *
 * `require.resolve` only resolves a path, it does not load vite's Node API, which
 * would emit the "CJS build of Vite's Node API is deprecated" warning. Going through
 * vite's own package keeps this correct in both layouts: /opt/node_modules in the
 * container, <project>/node_modules on the host, where the entry is simply redundant.
 */
const nodeModulesRoot = path.resolve(require.resolve('vite/package.json'), '../..');

module.exports = (config) => {
    // Listing fs.allow replaces Vite's default instead of extending it, so the root has
    // to be repeated explicitly — without it Vite stops serving the generated admin
    // entry at .strapi/client/app.js.
    const root = config.root || process.cwd();

    return {
        ...config,
        server: {
            ...config.server,
            fs: {
                ...(config.server && config.server.fs),
                allow: [root, nodeModulesRoot]
            }
        }
    };
};
