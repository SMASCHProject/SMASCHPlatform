import { mockLogger } from '../../../tests';
import { BuildingBlockType } from '../domain';
import { RBuildingBlock } from '../remote';
import { mapBB360Video } from './mapBB360Video';
import { mapBBAccordion } from './mapBBAccordion';
import { mapBBDocumentDownload } from './mapBBDocumentDownload';
import { mapBBH5P } from './mapBBH5P';
import { mapBBMedia } from './mapBBMedia';
import { mapBBPostBoard } from './mapBBPostBoard';
import { mapBBPostItBoard } from './mapBBPostItBoard';
import { mapBBReflectionQuestions } from './mapBBReflectionQuestions';
import { mapBBText } from './mapBBText';
import { mapBBTimeline } from './mapBBTimeline';
import { mapBuildingBlock, mapBuildingBlocks } from './mapBuildingBlocks';
import { mapBBMeetingBoard } from './meeting-board/mapBBMeetingBoard';

/*
The dynamic zone is the shared contract with the CMS, and there is no codegen: BuildingBlockType,
the switch in mapBuildingBlocks and the CMS component list are three hand-kept copies. A type added
to the enum without a case falls into `default`, and the block silently disappears from the tab.

The sub-mappers are stubbed on purpose. Five of them answer a missing container with `undefined`,
which is indistinguishable from an unhandled type -- routing is what has to be asserted here.
*/

jest.mock('./mapBBAccordion', () => ({
    mapBBAccordion: jest.fn(() => ({ stubbed: 'accordion' }))
}));
jest.mock('./mapBBDocumentDownload', () => ({
    mapBBDocumentDownload: jest.fn(() => ({ stubbed: 'documentDownload' }))
}));
jest.mock('./mapBBH5P', () => ({ mapBBH5P: jest.fn(() => ({ stubbed: 'h5p' })) }));
jest.mock('./mapBBMedia', () => ({ mapBBMedia: jest.fn(() => ({ stubbed: 'media' })) }));
jest.mock('./meeting-board/mapBBMeetingBoard', () => ({
    mapBBMeetingBoard: jest.fn(() => ({ stubbed: 'meetingBoard' }))
}));
jest.mock('./mapBBPostBoard', () => ({
    mapBBPostBoard: jest.fn(() => ({ stubbed: 'postBoard' }))
}));
jest.mock('./mapBBPostItBoard', () => ({
    mapBBPostItBoard: jest.fn(() => ({ stubbed: 'postItBoard' }))
}));
jest.mock('./mapBBReflectionQuestions', () => ({
    mapBBReflectionQuestions: jest.fn(() => ({ stubbed: 'reflectionQuestions' }))
}));
jest.mock('./mapBBText', () => ({ mapBBText: jest.fn(() => ({ stubbed: 'text' })) }));
jest.mock('./mapBBTimeline', () => ({ mapBBTimeline: jest.fn(() => ({ stubbed: 'timeline' })) }));
jest.mock('./mapBB360Video', () => ({ mapBB360Video: jest.fn(() => ({ stubbed: 'video360' })) }));

const routes: [BuildingBlockType, jest.Mock][] = [
    [BuildingBlockType.Accordion, mapBBAccordion as jest.Mock],
    [BuildingBlockType.DocumentDownload, mapBBDocumentDownload as jest.Mock],
    [BuildingBlockType.H5P, mapBBH5P as jest.Mock],
    [BuildingBlockType.Media, mapBBMedia as jest.Mock],
    [BuildingBlockType.MeetingBoard, mapBBMeetingBoard as jest.Mock],
    [BuildingBlockType.PostBoard, mapBBPostBoard as jest.Mock],
    [BuildingBlockType.PostItBoard, mapBBPostItBoard as jest.Mock],
    [BuildingBlockType.ReflectionQuestions, mapBBReflectionQuestions as jest.Mock],
    [BuildingBlockType.Text, mapBBText as jest.Mock],
    [BuildingBlockType.Timeline, mapBBTimeline as jest.Mock],
    [BuildingBlockType.Video360, mapBB360Video as jest.Mock]
];

const block = (type: string) =>
    ({ id: 1, __component: type, showQrCode: false }) as unknown as RBuildingBlock;

describe('mapBuildingBlock', () => {
    it('covers every BuildingBlockType', () => {
        expect(routes.map(([type]) => type).sort()).toEqual(
            Object.values(BuildingBlockType).sort()
        );
    });

    it.each(routes)('routes %s to its own mapper', (type, mapper) => {
        const result = mapBuildingBlock(block(type));

        expect(mapper).toHaveBeenCalledTimes(1);
        expect(result).toEqual(mapper.mock.results[0].value);

        const others = routes.filter(([, other]) => other !== mapper);
        others.forEach(([, other]) => expect(other).not.toHaveBeenCalled());
    });

    // A component added on the CMS side must not take the whole tab down with it.
    it('returns undefined for an unknown component', () => {
        expect(mapBuildingBlock(block('building-block.bb-does-not-exist'))).toBeUndefined();
    });
});

describe('mapBuildingBlocks', () => {
    it('maps an absent dynamic zone to an empty list', () => {
        expect(mapBuildingBlocks()).toEqual([]);
        expect(mapBuildingBlocks([])).toEqual([]);
    });

    it('drops unknown components instead of leaving holes in the list', () => {
        const mapped = mapBuildingBlocks([
            block(BuildingBlockType.Text),
            block('building-block.bb-does-not-exist'),
            block(BuildingBlockType.Accordion)
        ]);

        expect(mapped).toEqual([{ stubbed: 'text' }, { stubbed: 'accordion' }]);
    });

    // A block is an element of the tab's collection: a sub-mapper that throws on broken CMS data
    // drops that block and must not take the tab down.
    it('drops and logs a block whose mapper throws, keeping its siblings', () => {
        (mapBBPostBoard as jest.Mock).mockImplementationOnce(() => {
            throw new TypeError("Cannot read properties of null (reading 'startsWith')");
        });
        const broken = { ...block(BuildingBlockType.PostBoard), id: 2 } as RBuildingBlock;

        const mapped = mapBuildingBlocks([
            block(BuildingBlockType.Text),
            broken,
            block(BuildingBlockType.Accordion)
        ]);

        expect(mapped).toEqual([{ stubbed: 'text' }, { stubbed: 'accordion' }]);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ blockId: 2 }),
            expect.any(String)
        );
    });
});
