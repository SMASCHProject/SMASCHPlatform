const { getFullPopulatedTabs } = require('./getFullPopulatedTab');

const removeEmptyValues = (array) => array.filter((el) => el !== null && el !== undefined);

/**
 * Recursively stacks the full populated tabs and subtabs in their correct nesting order.
 *
 * @param {Object} templatePP - The template protopractice to process
 * @param {Array} allTemplateTabs - An array of full populated tabs
 * @returns An array of stacked tabs
 */
const stackTabs = (templatePP, allTemplateTabs) => {
    // Map over the tabs in the template
    return templatePP.tabs.map((templateTab) => {
        // Find the full populated tab with the same documentId as the current tab
        const mainTemplateTab = allTemplateTabs.find(
            (t) => t.documentId === templateTab.documentId && t.subtabs
        );

        // If the full populated tab is not found, return null
        if (!mainTemplateTab) return null;

        // Find the full populated subtabs for the current tab
        const subtabs = mainTemplateTab.subtabs?.map((subTab) =>
            allTemplateTabs.find((t) => t.documentId === subTab.documentId)
        );

        // Nest the full populated subtabs in their parent tab
        return {
            ...mainTemplateTab,
            subtabs
        };
    });
};

/**
 * Takes a template protopractice and sets the full populated tabs and subtabs in their
 * correct nesting order.
 *
 * @param {Object} templatePP - The template protopractice to process
 * @returns An array of stacked tabs
 */

const makeBlueprint = async (templatePP) => {
    if (!templatePP || !templatePP.tabs) return null;

    const allTemplateTabIds = templatePP.tabs.reduce((tabIds, tab) => {
        // Add the documentId of the current tab to the list of tabIds
        tabIds.push(tab.documentId);

        // If the tab has subtabs, add their documentIds to the list of tabIds
        if (tab.subtabs) tabIds.push(...tab.subtabs.map((subtab) => subtab.documentId));

        return tabIds;
    }, []);

    // Get the full populated tabs for the given tabIds and locale
    const allTemplateTabs = await getFullPopulatedTabs(allTemplateTabIds, templatePP.locale);

    // Stack the tabs in their correct nesting order
    const stackedTabs = stackTabs(templatePP, allTemplateTabs);

    // Remove any empty values from the array of stacked tabs
    return removeEmptyValues(stackedTabs);
};

module.exports = { makeBlueprint };
