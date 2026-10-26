import { BuildingBlockType } from '../domain';
import { RBBTimeline } from '../remote';
import { mockLogger } from '../../../tests';
import { mapBBTimeline } from './mapBBTimeline';

const block = (timelinePoint?: unknown[]) =>
    ({
        id: 9,
        __component: BuildingBlockType.Timeline,
        blockTitle: null,
        blockDescription: null,
        showQrCode: null,
        timelinePoint
    }) as unknown as RBBTimeline;

describe('mapBBTimeline', () => {
    it('fills missing point texts with an empty string', () => {
        const mapped = mapBBTimeline(block([{ id: 1, textLeft: 'links', textRight: null }]));

        expect(mapped?.timelinePoint).toEqual([{ id: 1, textLeft: 'links', textRight: '' }]);
    });

    // A timeline without points has nothing to show, so the block is dropped rather than rendered
    // as an empty frame.
    it.each([
        ['an unpopulated point list', undefined],
        ['an empty point list', []]
    ])('drops the block for %s', (_case, timelinePoint) => {
        expect(mapBBTimeline(block(timelinePoint))).toBeUndefined();
        // // The id is necessary to follow up in production
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ blockId: 9 }),
            expect.any(String)
        );
    });
});
