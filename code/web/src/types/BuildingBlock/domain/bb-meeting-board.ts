import { Author } from '../../User';
import { UserGeneratedContent } from '../../UserGeneratedContent';
import {
    BuildingBlockBase,
    BuildingBlockContainerBase,
    BuildingBlockType
} from '../domain/building-block';

export enum MeetingType {
    Online = 'online',
    Analogue = 'analog',
    Hybrid = 'hybrid'
}

interface Meeting {
    id: number;
    title?: UserGeneratedContent;
    description?: UserGeneratedContent;
    meetingType?: MeetingType;
    meetingLink?: string;
    location?: string;
    additionalInformation?: UserGeneratedContent;
    startTime?: string; // format HH:mm
    endTime?: string; // format HH:mm
    date?: Date;
    creator?: Author;
}

interface MeetingContainer extends Omit<BuildingBlockContainerBase, 'settings'> {
    meetings: Meeting[];
}

interface BBMeetingBoard extends BuildingBlockBase {
    type: BuildingBlockType.MeetingBoard;
    isTogether: boolean;
    meetingContainer: MeetingContainer[];
}

export type { BBMeetingBoard, MeetingContainer, Meeting };
