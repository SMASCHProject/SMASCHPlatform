import { getLogger } from '../../../logger/logger';
import { removeEmptyValues } from '../../../utils';
import { BuildingBlock, BuildingBlockType } from '../domain';
import {
    RBBReflectionQuestions,
    RBuildingBlock,
    RBBText,
    RBBAccordion,
    RBBDocumentDownload,
    RBBH5P,
    RBBMedia,
    RBBMeetingBoard,
    RBBPostBoard,
    RBBPostItBoard,
    RBBTimeline,
    RBB360Video
} from '../remote';
import { mapBBAccordion } from './mapBBAccordion';
import { mapBBDocumentDownload } from './mapBBDocumentDownload';
import { mapBBH5P } from './mapBBH5P';
import { mapBBMedia } from './mapBBMedia';
import { mapBBMeetingBoard } from './meeting-board/mapBBMeetingBoard';
import { mapBBPostBoard } from './mapBBPostBoard';
import { mapBBPostItBoard } from './mapBBPostItBoard';
import { mapBBReflectionQuestions } from './mapBBReflectionQuestions';
import { mapBBText } from './mapBBText';
import { mapBBTimeline } from './mapBBTimeline';
import { mapBB360Video } from './mapBB360Video';

const logger = getLogger('mapping');

export const mapBuildingBlock = (buildingBlock: RBuildingBlock): BuildingBlock | undefined => {
    switch (buildingBlock.__component) {
        case BuildingBlockType.Accordion:
            return mapBBAccordion(buildingBlock as RBBAccordion);
        case BuildingBlockType.DocumentDownload:
            return mapBBDocumentDownload(buildingBlock as RBBDocumentDownload);
        case BuildingBlockType.H5P:
            return mapBBH5P(buildingBlock as RBBH5P);
        case BuildingBlockType.Media:
            return mapBBMedia(buildingBlock as RBBMedia);
        case BuildingBlockType.MeetingBoard:
            return mapBBMeetingBoard(buildingBlock as RBBMeetingBoard);
        case BuildingBlockType.PostBoard:
            return mapBBPostBoard(buildingBlock as RBBPostBoard);
        case BuildingBlockType.PostItBoard:
            return mapBBPostItBoard(buildingBlock as RBBPostItBoard);
        case BuildingBlockType.Timeline:
            return mapBBTimeline(buildingBlock as RBBTimeline);
        case BuildingBlockType.Text:
            return mapBBText(buildingBlock as RBBText);
        case BuildingBlockType.ReflectionQuestions:
            const mappedQuestions = mapBBReflectionQuestions(
                buildingBlock as RBBReflectionQuestions
            );
            return mappedQuestions;
        case BuildingBlockType.Video360:
            return mapBB360Video(buildingBlock as RBB360Video);

        default:
            return undefined;
    }
};

// A block is an element of the tab's collection: one that cannot be mapped is dropped, never the tab.
const mapBuildingBlockOrDrop = (buildingBlock: RBuildingBlock): BuildingBlock | undefined => {
    try {
        return mapBuildingBlock(buildingBlock);
    } catch (e) {
        logger.error(
            { err: e, blockId: buildingBlock.id, component: buildingBlock.__component },
            'Could not map building block, dropped from the tab'
        );
        return undefined;
    }
};

export const mapBuildingBlocks = (buildingBlocks?: RBuildingBlock[]): BuildingBlock[] => {
    if (!buildingBlocks) return [];

    return removeEmptyValues(buildingBlocks.map(mapBuildingBlockOrDrop));
};
