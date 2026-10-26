'use strict';

const { getFullPopulatedTabs } = require('./getFullPopulatedTab');
const { blueprintOf } = require('../../../features/building-blocks/registry');

const makeBlockBlueprints = (content) => (content ?? []).map(blueprintOf);

/**
 * Forward-only locale copy for a tab. Creates the *missing* target-locale versions of a tab and
 * its subtabs from `sourceLocale`, using the buildingblock registry's blueprint (ids stripped,
 * empty user shells dropped, editorial text kept as a translation seed). Existing locales are
 * left untouched and reported as skipped.
 *
 * @param {{ documentId: string, sourceLocale: string }} args
 * @returns {Promise<{ created: string[], skipped: string[], failed: string[] }>}
 */
const copyTabToLocales = async ({ documentId, sourceLocale }) => {
    const report = { created: [], skipped: [], failed: [] };

    const [sourceTab] = await getFullPopulatedTabs([documentId], sourceLocale);
    if (!sourceTab) throw new Error(`TAB_NOT_FOUND_${documentId}_${sourceLocale}`);

    const allLocales = await strapi.plugin('i18n').service('locales').find();
    const targetLocales = allLocales.map((l) => l.code).filter((code) => code !== sourceLocale);

    const subtabIds = (sourceTab.subtabs ?? []).map((s) => s.documentId);
    const subtabs = subtabIds.length ? await getFullPopulatedTabs(subtabIds, sourceLocale) : [];

    const ensureLocales = async (tab, subtabRelIds) => {
        const existing = new Set((tab.localizations ?? []).map((l) => l.locale));
        // `subtabs` is a non-localized shared relation: writing `set: []` would detach subtabs in
        // every locale, including the source. Only set it when there is something to set.
        const subtabsRelation = subtabRelIds?.length ? { subtabs: { set: subtabRelIds } } : {};

        // Blueprint once per tab (identical for every target locale). A malformed block fails the
        // same way for all of them, so record this tab's missing locales as failed and skip it --
        // a subtab is one element in a collection, it must not abort the whole run.
        let content;
        try {
            content = makeBlockBlueprints(tab.content);
        } catch (error) {
            for (const locale of targetLocales) {
                if (!existing.has(locale)) report.failed.push(`${tab.identifier}:${locale}`);
            }
            strapi.log.error(
                `copyTabToLocales: blueprint failed for ${tab.documentId}: ${error?.message}`
            );
            return;
        }

        for (const locale of targetLocales) {
            const key = `${tab.identifier}:${locale}`;
            if (existing.has(locale)) {
                report.skipped.push(key);
                continue;
            }
            try {
                await strapi.documents('api::tab.tab').update({
                    documentId: tab.documentId,
                    locale,
                    data: {
                        identifier: tab.identifier,
                        tabLabel: tab.tabLabel,
                        subtabsTitle: tab.subtabsTitle,
                        isTeachersOnly: tab.isTeachersOnly,
                        content,
                        ...subtabsRelation
                    }
                });
                report.created.push(key);
            } catch (error) {
                report.failed.push(key);
                strapi.log.error(
                    `copyTabToLocales: ${tab.documentId} -> ${locale} failed: ${error?.message}`
                );
            }
        }
    };

    // Subtabs first, so the parent's subtabs relation renders in the new locale.
    for (const subtab of subtabs) await ensureLocales(subtab, []);
    await ensureLocales(sourceTab, subtabIds);

    return report;
};

module.exports = { copyTabToLocales };
