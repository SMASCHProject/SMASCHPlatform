import { BuildingBlockType } from '../domain';
import { RBBH5P } from '../remote/bb-h5p';
import { mapBBH5P } from './mapBBH5P';

/*
Trivial field mapper reached by mapBuildingBlocks for BuildingBlockType.H5P -- pins the null ->
undefined fallback for every optional field and the showQrCode boolean coercion.
*/

const block = (overrides: Record<string, unknown> = {}) =>
    ({
        id: 9,
        __component: BuildingBlockType.H5P,
        blockTitle: null,
        blockDescription: null,
        showQrCode: null,
        subtitle: null,
        content: null,
        ...overrides
    }) as unknown as RBBH5P;

describe('mapBBH5P', () => {
    it('maps a populated block', () => {
        const mapped = mapBBH5P(
            block({
                blockTitle: 'Titel',
                blockDescription: 'Beschreibung',
                showQrCode: true,
                subtitle: 'Untertitel',
                content: '<iframe src="h5p" />'
            })
        );

        expect(mapped).toEqual({
            id: 9,
            type: BuildingBlockType.H5P,
            blockTitle: 'Titel',
            blockDescription: 'Beschreibung',
            showQrCode: true,
            subtitle: 'Untertitel',
            content: '<iframe src="h5p" />'
        });
    });

    it('falls back to undefined for missing optional fields', () => {
        const mapped = mapBBH5P(block());

        expect(mapped.blockTitle).toBeUndefined();
        expect(mapped.blockDescription).toBeUndefined();
        expect(mapped.subtitle).toBeUndefined();
        expect(mapped.content).toBeUndefined();
    });

    it('coerces a missing showQrCode to false', () => {
        expect(mapBBH5P(block({ showQrCode: undefined })).showQrCode).toBe(false);
        expect(mapBBH5P(block({ showQrCode: null })).showQrCode).toBe(false);
    });
});
