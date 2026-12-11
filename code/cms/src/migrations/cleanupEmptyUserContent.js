'use strict';

const { allPopulatePaths, specOf, isEmptyNode } = require('../features/building-blocks/registry');

/**
 * One-off cleanup: removes user-generated items without any content from every tab.
 *
 * These shells came out of the pp-templates. `blueprintOf` copied the `posts` level verbatim, so a
 * template post without author, date or text travelled into every protopractice created from it —
 * visible in the UI as an empty post by "Unknown User" with an approve button. The registry now
 * drops them while copying (`dropEmptyOnCopy`); this script clears what is already in the database.
 *
 * Removes only what `isEmptyNode` considers empty. Posts that carry text but no author stay: they
 * show "Unknown User" too, but they have content.
 *
 * Writes through the document service rather than SQL — deleting component rows directly would
 * leave orphans behind in the `*_cmps` link tables.
 *
 * Dry run unless `CLEANUP_APPLY=true`:
 *   echo "await require('/opt/app/src/migrations/cleanupEmptyUserContent.js').cleanupEmptyUserContent()" \
 *     | podman exec -i -w /opt/app -e PORT=1338 smasch npx strapi console
 */

const PAGE_SIZE = 100;

/**
 * Walks a node and rebuilds it without the empty items of the levels marked `dropEmptyOnCopy`.
 *
 * @param {Object} node
 * @param {Object<string, import('../features/building-blocks/registry').FieldSpec>} fields
 * @param {Object<string, number>} acc Counter per field name, accumulated across the walk.
 * @returns {Object} the node, rebuilt where something changed
 */
const pruneNode = (node, fields, acc) => {
    let result = node;

    for (const [name, field] of Object.entries(fields ?? {})) {
        const value = node?.[name];
        if (!value) continue;

        if (field.kind === 'list') {
            const kept = value
                .filter((item) => {
                    const drop = field.dropEmptyOnCopy && isEmptyNode(item, field.fields);
                    if (drop) acc[name] = (acc[name] ?? 0) + 1;
                    return !drop;
                })
                .map((item) => pruneNode(item, field.fields, acc));

            if (kept.length !== value.length || kept.some((item, i) => item !== value[i])) {
                result = { ...result, [name]: kept };
            }
        } else if (field.kind === 'single') {
            const pruned = pruneNode(value, field.fields, acc);
            if (pruned !== value) result = { ...result, [name]: pruned };
        }
    }
    return result;
};

/**
 * Reads every tab of a locale, page by page — the API default limit is 25.
 *
 * Pages until a request comes back empty rather than stopping on a short page: `config/api.js`
 * caps `maxLimit` at 100, so a page may be shorter than asked for without being the last one.
 *
 * @returns {Promise<number>} how many tabs were read
 */
const eachTabOfLocale = async (locale, populate, handle) => {
    let seen = 0;

    for (let start = 0; ; start += PAGE_SIZE) {
        const page = await strapi.documents('api::tab.tab').findMany({
            locale,
            populate,
            start,
            limit: PAGE_SIZE
        });
        if (page.length === 0) return seen;

        for (const tab of page) await handle(tab);
        seen += page.length;
    }
};

const cleanupEmptyUserContent = async () => {
    const apply = process.env.CLEANUP_APPLY === 'true';
    const populate = allPopulatePaths('content');
    const locales = (await strapi.plugin('i18n').service('locales').find()).map((l) => l.code);

    const total = {};
    const touched = [];
    const tabsRead = {};

    for (const locale of locales) {
        tabsRead[locale] = await eachTabOfLocale(locale, populate, async (tab) => {
            /** @type {Object<string, number>} */
            const removed = {};
            const content = (tab.content ?? []).map((block) =>
                pruneNode(block, specOf(block.__component).fields, removed)
            );

            const count = Object.values(removed).reduce((sum, n) => sum + n, 0);
            if (count === 0) return;

            for (const [field, n] of Object.entries(removed)) {
                total[field] = (total[field] ?? 0) + n;
            }
            touched.push(`${locale}  ${tab.identifier}  ${JSON.stringify(removed)}`);

            if (apply) {
                await strapi.documents('api::tab.tab').update({
                    documentId: tab.documentId,
                    locale,
                    data: { content }
                });
            }
        });
    }

    strapi.log.info(`=== ${apply ? 'ENTFERNT' : 'DRY RUN — nichts geschrieben'} ===`);
    strapi.log.info(`Gelesene Tabs pro Locale: ${JSON.stringify(tabsRead)}`);
    for (const line of touched) {
        strapi.log.info(`  ${line}`);
    }
    strapi.log.info(`Summe pro Ebene: ${JSON.stringify(total, null, 2)}`);
    strapi.log.info(`Betroffene Tab-Locale-Paare: ${touched.length}`);
    if (!apply) {
        strapi.log.info('Zum Ausführen: CLEANUP_APPLY=true');
    }

    return { total, touched: touched.length, tabsRead, applied: apply };
};

module.exports = { cleanupEmptyUserContent, pruneNode };
