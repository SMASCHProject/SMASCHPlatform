import { BuildingBlockType } from '../domain';
import { RBBText } from '../remote';
import { mapBBText } from './mapBBText';

/*
Trivial field mapper reached by mapBuildingBlocks for BuildingBlockType.Text -- pins the null ->
undefined fallback for the optional fields and the showQrCode boolean coercion.
*/

const block = (overrides: Record<string, unknown> = {}) =>
    ({
        id: 9,
        __component: BuildingBlockType.Text,
        blockTitle: null,
        blockDescription: null,
        showQrCode: null,
        ...overrides
    }) as unknown as RBBText;

describe('mapBBText', () => {
    it('maps a populated block', () => {
        const mapped = mapBBText(
            block({ blockTitle: 'Titel', blockDescription: '**Markdown**', showQrCode: true })
        );

        expect(mapped).toEqual({
            id: 9,
            type: BuildingBlockType.Text,
            blockTitle: 'Titel',
            blockDescription: '**Markdown**',
            showQrCode: true
        });
    });

    it('falls back to undefined for missing title and description', () => {
        const mapped = mapBBText(block());

        expect(mapped.blockTitle).toBeUndefined();
        expect(mapped.blockDescription).toBeUndefined();
    });

    it('coerces a missing showQrCode to false', () => {
        expect(mapBBText(block({ showQrCode: undefined })).showQrCode).toBe(false);
        expect(mapBBText(block({ showQrCode: null })).showQrCode).toBe(false);
    });
});
