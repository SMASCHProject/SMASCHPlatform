const { allPopulatePaths } = require('../../../features/building-blocks/registry');

/**
 * Populate paths for a tab, derived from the buildingblock registry.
 *
 * The paths for the dynamic zone used to be written out by hand here. That list drifted from
 * the schema — the 360 video fields were missing, and `posts.links` pointed at a scalar field
 * that never needed populating. The registry now derives them from one description per block
 * type, checked against the component schemas in
 * tests/unit/features/building-blocks/registry.test.js.
 *
 * `content` and `subtabs` are tab-level, not block-level, so they stay here. The localizations
 * branch is mirrored below — keeping two hand-written copies is how the 360 video fields went
 * missing from both of them.
 *
 * Whatever is not listed here is missing from the *copy* when a protopractice is created from a
 * template (makeBlueprint) or when locale copies are made (createLocalizations).
 *
 * Keep in sync with smasch-fe/src/api/tabs/fetchTabs.ts.
 */
const CONTENT_POPULATE = ['subtabs', ...allPopulatePaths('content')];

const TAB_POPULATE = [
    ...CONTENT_POPULATE,
    'localizations',
    ...CONTENT_POPULATE.map((path) => `localizations.${path}`)
];

/**
 * Gets a list of fully populated tabs by the given document ids and locale.
 *
 * @param {Array<string>} documentIds - The document ids to filter the tabs by.
 * @param {string} locale - The locale to filter the tabs by.
 *
 * @returns {Promise<Array<Object>>} - A promise for the list of fully populated tabs.
 */
const getFullPopulatedTabs = async (documentIds, locale) => {
    try {
        return await strapi.documents('api::tab.tab').findMany({
            filters: {
                documentId: { $in: documentIds }
            },
            locale,
            // The document service types `populate` as a generated per-content-type shape; a plain
            // list of paths is what Strapi accepts at runtime but does not satisfy that type.
            populate: /** @type {any} */ (TAB_POPULATE)
        });
    } catch (error) {
        strapi.log.error(
            `Error fetching full populated tabs with ids ${documentIds?.join(', ')} and locale ${locale}: ${error?.message}`
        );
        return [];
    }
};
module.exports = { getFullPopulatedTabs, CONTENT_POPULATE, TAB_POPULATE };
