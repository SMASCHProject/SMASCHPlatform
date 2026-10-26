import { StrapiComponent } from '../../General';
import { MarkdownText } from '../../MarkDownText';
import { BBAccordion } from './bb-accordion';
import { BBDocumentDownload } from './bb-document-download';
import { BBH5P } from './bb-h5p';
import { BBMedia } from './bb-media';
import { BBMeetingBoard } from './bb-meeting-board';
import { BBPostBoard } from './bb-post-board';
import { BBPostItBoard } from './bb-post-it-board';
import { BBReflectionQuestions } from './bb-reflection-questions';
import { BBText } from './bb-text';
import { BBTimeline } from './bb-timeline';
import { BB360Video } from './bb-360-video';

export const defaultContainerSettings = {
    isVisibleSchool1: true,
    isVisibleSchool2: true,
    isEditableSchool1: true,
    isEditableSchool2: true,
    isAdminConfirm: false
};

export enum BuildingBlockType {
    Accordion = 'building-block.bb-accordion',
    DocumentDownload = 'building-block.bb-document-download',
    H5P = 'building-block.bb-h5-p',
    Media = 'building-block.bb-media',
    MeetingBoard = 'building-block.bb-meeting',
    PostBoard = 'building-block.bb-post-board',
    PostItBoard = 'building-block.bb-post-it-board',
    ReflectionQuestions = 'building-block.bb-reflection-question',
    Text = 'building-block.bb-markdown',
    Timeline = 'building-block.bb-timeline',
    Video360 = 'building-block.bb-360-video'
}

interface BuildingBlockBase extends StrapiComponent {
    type: BuildingBlockType;
    blockTitle?: string;
    blockDescription?: MarkdownText;
    showQrCode: boolean;
}

interface BuildingBlockContainerBase extends StrapiComponent {
    containerTitle?: string;
    containerDescription?: MarkdownText;
    settings: BBContainerSettings;
}

interface BuildingBlockContainerSectionBase extends StrapiComponent {
    sectionTitle?: string;
}

interface BBContainerSettings {
    isVisibleSchool1: boolean;
    isVisibleSchool2: boolean;
    isEditableSchool1: boolean;
    isEditableSchool2: boolean;
    isAdminConfirm: boolean;
}

type BuildingBlock =
    | BBAccordion
    | BBDocumentDownload
    | BBH5P
    | BBMedia
    | BBMeetingBoard
    | BBPostBoard
    | BBPostItBoard
    | BBReflectionQuestions
    | BBTimeline
    | BBText
    | BB360Video;

export type {
    BuildingBlock,
    BBContainerSettings,
    BuildingBlockBase,
    BuildingBlockContainerBase,
    BuildingBlockContainerSectionBase
};
