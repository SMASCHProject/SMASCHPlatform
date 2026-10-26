const { blueprintOf } = require('../../../features/building-blocks/registry');

function createTabIdentifier(ppTitle, tabIdentifier) {
    // combine the title of the protopractice, the identifier of the tab and a random string to create a unique tab identifier
    let result = `${ppTitle}_${tabIdentifier}_`;
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const charactersLength = characters.length;
    for (let i = 0; i < 3; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
}

/**
 * Creates the copyable blueprints for a tab's dynamic zone.
 *
 * The per-block rules (which ids to strip, where isTogether comes from) live in the
 * buildingblock registry. They used to be a switch here, which is how the reflection question
 * branch ended up reading `postItContainer` — a field that block does not have.
 *
 * @param {Array<Object>} content - the tab content / array of building blocks
 * @returns {Array<Object>} - the blueprints
 */
const makeBlockBlueprints = (content) => (content ?? []).map(blueprintOf);

const getLocalizedTabData = (templateTab, subtabIds, identifier) => {
    return {
        locale: templateTab.locale,
        data: {
            identifier,
            content: makeBlockBlueprints(templateTab.content),
            tabLabel: templateTab.tabLabel,
            subtabsTitle: templateTab.subtabsTitle,
            subtabs: { set: subtabIds ?? [] },
            // `isTeachersOnly` is localized, so every locale carries its own value. Without it
            // here only the main locale kept the flag and every localization fell back to
            // false — a teachers-only tab became visible to pupils in every other language.
            isTeachersOnly: templateTab.isTeachersOnly
        }
    };
};

/**
 * Creates a new tab with the given template tab and already created subtab ids.
 * The function creates a copy of the given template tab and adds the subtab ids.
 * Afterwards, it updates the tab and adds the localized versions
 *
 * @param {Object} templateTab - the template tab to copy
 * @param {Array} subtabIds - the documentIds of the already created subtabs
 * @returns {Promise<Object>} - the created tab
 */
const createTabCopy = async (templateTab, subtabIds, ppTitle) => {
    try {
        // create a unique identifier for the new tab and also the localizations
        const uniqueIdentifier = createTabIdentifier(ppTitle, templateTab.identifier);

        // also copy the localized versions of the template tab
        const localizedVersions = templateTab.localizations.map((l) =>
            getLocalizedTabData(l, subtabIds, uniqueIdentifier)
        );

        // create the new tab with blueprint content and set the subtabs if provided
        const createdTab = await strapi.documents('api::tab.tab').create({
            locale: templateTab.locale,
            data: {
                identifier: uniqueIdentifier,
                content: makeBlockBlueprints(templateTab.content),
                tabLabel: templateTab.tabLabel,
                subtabsTitle: templateTab.subtabsTitle,
                locale: templateTab.locale,
                subtabs: { set: subtabIds ?? [] },
                isTeachersOnly: templateTab.isTeachersOnly
            }
        });

        // add the localized versions to the created tab
        await Promise.all(
            localizedVersions.map(({ data, locale }) =>
                strapi.documents('api::tab.tab').update({
                    documentId: createdTab.documentId,
                    locale,
                    data
                })
            )
        );
        return createdTab;
    } catch (error) {
        strapi.log.error(
            `Error creating tab copy for template tab ${templateTab?.identifier}: ${error?.message}`
        );
        return null;
    }
};

module.exports = { createTabCopy };
