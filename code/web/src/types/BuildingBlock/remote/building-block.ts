import { StrapiComponent } from '../../General';
import { BBContainerSettings, BuildingBlockType } from '../domain/building-block';
import { RBBAccordion } from './bb-accordion';
import { RBBDocumentDownload } from './bb-document-download';
import { RBBH5P } from './bb-h5p';
import { RBBMedia } from './bb-media';
import { RBBMeetingBoard } from './bb-meeting-board';
import { RBBPostBoard } from './bb-post-board';
import { RBBPostItBoard } from './bb-post-it-board';
import { RBBReflectionQuestions } from './bb-reflection-questions';
import { RBBText } from './bb-text';
import { RBBTimeline } from './bb-timeline';
import { RBB360Video } from './bb-360-video';
import { Locale } from '../../../dictionaries';

type RBuildingBlockType = BuildingBlockType;

interface RBBContainerSettings {
    isVisibleSchool1: boolean;
    isVisibleSchool2: boolean;
    isEditableSchool1: boolean;
    isEditableSchool2: boolean;
    isAdminConfirm: boolean;
}

interface RBuildingBlockBase extends StrapiComponent {
    __component: RBuildingBlockType;
    blockTitle: string | null;
    blockDescription: string | null;
    showQrCode?: boolean;
}

type RUpdateSettings = {
    locale: Locale;
    tabId: string;
    bbId: number;
    containerId: number;
    settings: BBContainerSettings;
};

type RBuildingBlock =
    | RBBAccordion
    | RBBDocumentDownload
    | RBBH5P
    | RBBMedia
    | RBBMeetingBoard
    | RBBPostBoard
    | RBBPostItBoard
    | RBBReflectionQuestions
    | RBBText
    | RBBTimeline
    | RBB360Video;

export type { RBuildingBlockBase, RBBContainerSettings, RBuildingBlock, RUpdateSettings };
