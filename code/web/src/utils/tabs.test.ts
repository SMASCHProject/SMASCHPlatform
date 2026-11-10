import { Tab } from '../types/Tab';
import { getAllSubTabIds, resolveTabIndex, sortTabsAndSubtabs } from './tabs';

// The tab-fetching path. getAllSubTabIds collects the sub-tab documentIds for a locale, falling
// back to a tab's localized copy when the tab itself is in another language. sortTabsAndSubtabs
// re-nests the fully-populated subtabs under their parents by documentId and silently drops any
// parent or subtab that is not present in the flat list (via removeEmptyValues). A regression here
// yields an empty or half-populated navigation tree.

const tab = (overrides: Partial<Tab> = {}): Tab =>
    ({
        id: 1,
        documentId: 'tab-1',
        identifier: 'tab',
        tabLabel: 'Tab',
        subtabs: [],
        isTeachersOnly: false,
        locale: 'de',
        ...overrides
    }) as unknown as Tab;

describe('getAllSubTabIds', () => {
    it('returns the subtab ids for a tab already in the requested locale', () => {
        const t = tab({ subtabs: [tab({ documentId: 's1' }), tab({ documentId: 's2' })] });
        expect(getAllSubTabIds([t], 'de')).toEqual(['s1', 's2']);
    });

    it('uses the tab own subtabs when it has no localizations, even on locale mismatch', () => {
        const t = tab({
            locale: 'en',
            localizations: undefined,
            subtabs: [tab({ documentId: 's1' })]
        });
        expect(getAllSubTabIds([t], 'de')).toEqual(['s1']);
    });

    it('reads the localized copy subtabs when the tab is in another language', () => {
        const t = tab({
            locale: 'en',
            subtabs: [tab({ documentId: 'en-sub' })],
            localizations: [
                tab({ locale: 'de', subtabs: [tab({ documentId: 'de-sub' })] })
            ] as never
        });
        expect(getAllSubTabIds([t], 'de')).toEqual(['de-sub']);
    });

    it('flattens across multiple tabs', () => {
        const a = tab({ documentId: 'a', subtabs: [tab({ documentId: 'a1' })] });
        const b = tab({ documentId: 'b', subtabs: [tab({ documentId: 'b1' })] });
        expect(getAllSubTabIds([a, b], 'de')).toEqual(['a1', 'b1']);
    });
});

describe('sortTabsAndSubtabs', () => {
    it('nests the fully-populated subtabs into their parent', () => {
        const parent = tab({ documentId: 'p', subtabs: [tab({ documentId: 's1' })] });
        const fullParent = tab({
            documentId: 'p',
            tabLabel: 'Parent',
            subtabs: [tab({ documentId: 's1' })]
        });
        const fullSub = tab({ documentId: 's1', tabLabel: 'Sub full' });

        const result = sortTabsAndSubtabs([parent], [fullParent, fullSub]);
        expect(result).toHaveLength(1);
        expect(result[0].tabLabel).toBe('Parent');
        expect(result[0].subtabs).toHaveLength(1);
        expect(result[0].subtabs[0].tabLabel).toBe('Sub full');
    });

    it('returns the main tab unchanged when it has no subtabs', () => {
        const parent = tab({ documentId: 'p', subtabs: [] });
        const full = tab({ documentId: 'p', tabLabel: 'Full', subtabs: [] });
        const result = sortTabsAndSubtabs([parent], [full]);
        expect(result).toEqual([full]);
    });

    it('drops a parent that is missing from the flat list', () => {
        const parent = tab({ documentId: 'missing' });
        expect(sortTabsAndSubtabs([parent], [])).toEqual([]);
    });

    it('drops a subtab that cannot be resolved in the flat list', () => {
        const parent = tab({ documentId: 'p', subtabs: [tab({ documentId: 'ghost' })] });
        const fullParent = tab({ documentId: 'p', subtabs: [tab({ documentId: 'ghost' })] });
        const result = sortTabsAndSubtabs([parent], [fullParent]);
        expect(result[0].subtabs).toEqual([]);
    });
});

describe('resolveTabIndex', () => {
    // A link addresses its tab by documentId: a group account sees fewer tabs than a teacher
    // (no teachers-only ones), so a position would point at a different tab for it.
    const tabs = [tab({ documentId: 'a' }), tab({ documentId: 'b' }), tab({ documentId: 'c' })];

    it('finds the tab by its documentId', () => {
        expect(resolveTabIndex('c', tabs)).toBe(2);
    });

    it('reads a number as the position, as links from before 2026-11 do', () => {
        expect(resolveTabIndex('1', tabs)).toBe(1);
    });

    it.each([null, '', 'unknown', '3', '-1', '1.5'])(
        'falls back to the first tab for %p',
        (value) => {
            expect(resolveTabIndex(value, tabs)).toBe(0);
        }
    );
});
