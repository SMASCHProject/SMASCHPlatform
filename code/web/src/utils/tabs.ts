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
