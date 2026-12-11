const { getFullPopulatedTabs } = require('../../tab/helpers/getFullPopulatedTab');

async function copyPPTemplateForNewLang(data) {
    if (data === undefined) return null;

    const { templateId, originalLocale, newLocale } = data;

    // Load the source-locale template so its tabs and name can be copied into the new locale.
    const template = await strapi.documents('api::pp-template.pp-template').findOne({
        documentId: templateId,
        locale: originalLocale,
        populate: ['tabs', 'tabs.subtabs', 'localizations']
    });
    if (template === null) return null;

    if (template.localizations.find((l) => l.locale === newLocale)) {
        // Localizations already exist
        return template;
    }

    const tabIds = template.tabs.map((tab) => tab.documentId);
    const subTabIds = template.tabs
        .map((tab) => tab.subtabs.map((subtab) => subtab.documentId))
        .flat();

    const tabs = await getFullPopulatedTabs(tabIds, originalLocale);
    const subtabs = await getFullPopulatedTabs(subTabIds, originalLocale);

    // The result is not needed — only `tabUpdate` below feeds into the template update. The
    // subtabs are written for their own sake.
    await Promise.all(
        subtabs.map(async (subtab) => {
            if (subtab.localizations.find(({ locale }) => locale === newLocale)) {
                // Localizations already exist
                return subtab;
            }
            const { id, documentId, createdAt, updatedAt, locale, localizations, ...rest } = subtab;
            const updatedsubtab = await strapi.documents('api::tab.tab').update({
                documentId: subtab.documentId,
                locale: newLocale,
                data: {
                    ...rest,
                    publishedAt: new Date()
                },
                populate: ['content']
            });
            return updatedsubtab;
        })
    );

    const tabUpdate = await Promise.all(
        tabs.map(async (tab) => {
            if (tab.localizations.find(({ locale }) => locale === newLocale)) {
                // Localizations already exist
                return tab;
            }
            const {
                id,
                documentId,
                createdAt,
                updatedAt,
                locale,
                localizations,
                subtabs,
                ...rest
            } = tab;

            return await strapi.documents('api::tab.tab').update({
                documentId: tab.documentId,
                locale: newLocale,
                data: {
                    ...rest,
                    subtabs: { set: subtabs.map(({ documentId }) => documentId) },
                    publishedAt: new Date()
                },
                populate: ['subtabs']
            });
        })
    );

    const localizedVersion = await strapi.documents('api::pp-template.pp-template').update({
        documentId: templateId,
        locale: newLocale,
        data: {
            name: template.name,
            tabs: { set: tabUpdate.map(({ documentId }) => documentId) },
            publishedAt: new Date()
        },
        populate: ['tabs', 'tabs.subtabs']
    });
    return localizedVersion;
}

module.exports = { copyPPTemplateForNewLang };
