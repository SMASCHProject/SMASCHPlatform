import { Locale } from '../dictionaries';
import { Tab } from '../types/Tab';
import { removeEmptyValues } from './array';

export const getAllSubTabIds = (tabs: Tab[], locale: Locale) =>
    tabs.flatMap((tab) => {
        // if the tab has the selected locale, get return its subtab ids
        if (tab.locale === locale || !tab.localizations)
            return tab.subtabs.map((t) => t.documentId);
        else {
            // if not, look for the localized version and get the subtabs
            // this is an edge case, if a tab has not the same elements in every language
            return tab.localizations
                .find((l) => l.locale === locale)
                ?.subtabs.map((t) => t.documentId);
        }
    }) ?? [];

export const sortTabsAndSubtabs = (parentTabs: Tab[], allTabs: Tab[]) =>
    removeEmptyValues(
        parentTabs.map((tab) => {
            const mainTab = allTabs.find((t) => t.documentId === tab.documentId);
            if (!mainTab) return null;
            if (mainTab.subtabs.length > 0) {
                // nest the full populated subtabs in their parent tab
                return {
                    ...mainTab,
                    subtabs: removeEmptyValues(
                        mainTab.subtabs.map((subTab) =>
                            allTabs.find((t) => t.documentId === subTab.documentId)
                        )
                    )
                };
            }
            return mainTab;
        })
    );

/**
 * The position of the tab a `tab`/`subtab` query value addresses, among the tabs on screen. Links
 * carry the tab's documentId: it is the same in every locale, and a position would point at a
 * different tab for a group account, which sees no teachers-only tabs. A number is read as the
 * position, as links (and printed QR codes) from before 2026-11 carry it. Anything else, and no
 * value at all, is the first tab.
 */
export const resolveTabIndex = (value: string | null, tabs: Pick<Tab, 'documentId'>[]) => {
    const byId = tabs.findIndex((tab) => tab.documentId === value);
    if (byId >= 0) return byId;

    const position = Number(value);
    return Number.isInteger(position) && position >= 0 && position < tabs.length ? position : 0;
};
