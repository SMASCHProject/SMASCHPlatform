import { BuildingBlockType } from '../domain';
import { RBBAccordion } from '../remote/bb-accordion';
import { mapBBAccordion } from './mapBBAccordion';

const block = (overrides: Record<string, unknown> = {}) =>
    ({
        id: 9,
        __component: BuildingBlockType.Accordion,
        blockTitle: null,
        blockDescription: null,
        showQrCode: null,
        accordions: [{ accordionTitle: 'Frage', accordionText: 'Antwort' }],
        ...overrides
    }) as unknown as RBBAccordion;

describe('mapBBAccordion', () => {
    it('keeps title and text of every tile and coerces showQrCode', () => {
        const mapped = mapBBAccordion(block());

        expect(mapped.accordions).toEqual([{ accordionTitle: 'Frage', accordionText: 'Antwort' }]);
        expect(mapped.showQrCode).toBe(false);
        expect(mapped.blockTitle).toBeUndefined();
    });

    /*
    accordions.map ran unguarded, unlike the boards. An unpopulated tile list threw from inside the
    block, and mapTab rethrows -- so one incomplete accordion took the whole tab down.
    */
    it('does not throw when the tiles were not populated', () => {
        const withoutTiles = block({ accordions: undefined });

        expect(() => mapBBAccordion(withoutTiles)).not.toThrow();
        expect(mapBBAccordion(withoutTiles).accordions).toEqual([]);
    });
});
