import { RTab } from '../remote/tab';
import { mockLogger, rTab } from '../../../tests';
import { mapTab, mapTabs } from './mapTabs';

/*
A tab is the aggregate a page renders, so mapTab logs and rethrows rather than degrading -- unlike
the building blocks inside it, which are dropped one by one. See the mapping rule in
docs/de/10-entwicklung/architektur.md.
*/

describe('mapTab', () => {
    it('maps a tab whose relations were not populated', () => {
        expect(mapTab(rTab())).toEqual({
            id: 1,
            documentId: 'tab-1',
            identifier: 'introduction',
            tabLabel: 'Einführung',
            isTeachersOnly: false,
            content: [],
            subtabsTitle: undefined,
            subtabs: [],
            locale: 'de',
            localizations: []
        });
    });

    it('maps subtabs and localizations recursively', () => {
        const mapped = mapTab(
            rTab({
                subtabsTitle: 'Unterthemen',
                subtabs: [rTab({ id: 2, documentId: 'tab-2', identifier: 'details' })],
                localizations: [rTab({ id: 3, documentId: 'tab-3', locale: 'en' })]
            })
        );

        expect(mapped.subtabsTitle).toBe('Unterthemen');
        expect(mapped.subtabs.map(({ identifier }) => identifier)).toEqual(['details']);
        expect(mapped.localizations?.map(({ locale }) => locale)).toEqual(['en']);
    });

    /*
    The aggregate rule in the other direction: a tab that cannot be mapped is not silently emptied.
    The throw travels up to the api layer, which turns it into an error the page can report.
    */
    it('rethrows when the content is not what the type promises', () => {
        const brokenContent = rTab({ content: {} as unknown as RTab['content'] });

        expect(() => mapTab(brokenContent)).toThrow(TypeError);
        // // The id is necessary to follow up in production
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ tabId: 'tab-1' }),
            expect.any(String)
        );
    });
});

describe('mapTabs', () => {
    it('maps an absent list to an empty one', () => {
        expect(mapTabs()).toEqual([]);
    });

    it('maps every tab it is given', () => {
        expect(mapTabs([rTab(), rTab({ id: 2, documentId: 'tab-2' })])).toHaveLength(2);
    });
});
