import { Locale } from '../../../dictionaries';
import { StrapiComponent, StrapiUserRelation } from '../../General';
import { RUser } from '../../User';
import { RUserGeneratedContent } from '../../UserGeneratedContent';
import { MeetingType } from '../domain';
import { BuildingBlockType } from '../domain/building-block';
import { RBuildingBlockBase } from './building-block';

interface RMeeting extends StrapiComponent {
    meetingTitle?: RUserGeneratedContent | null;
    meetingDescription?: RUserGeneratedContent | null;
    meetingType: MeetingType;
    meetingLink: string | null;
    location: string | null;
    additionalInformation?: RUserGeneratedContent | null;
    startTime: string | null;
    endTime: string | null;
    date: string | null;
    creator?: RUser;
}

interface RCreateMeetingData {
    meetingTitle: RUserGeneratedContent;
    meetingDescription: RUserGeneratedContent;
    meetingType: MeetingType;
    meetingLink?: string;
    location?: string;
    additionalInformation?: RUserGeneratedContent;
    startTime: string;
    endTime: string;
    date: Date;
    creator?: StrapiUserRelation;
}

type RCreateMeetingBody = {
    locale: Locale;
    tabId: string;
    bbId: number;
    containerId: number;
    meeting: RCreateMeetingData;
};

type RUpdateMeetingData = Partial<RCreateMeetingData> & { id: number };

type RUpdateMeetingBody = {
    locale: Locale;
    tabId: string;
    bbId: number;
    containerId: number;
    meeting: RUpdateMeetingData;
};

type RDeleteMeetingBody = Omit<RCreateMeetingBody, 'meeting'> & {
    meetingId: number;
};

interface RMeetingContainer extends StrapiComponent {
    containerTitle: string | null;
    containerDescription: string | null;
    meetings?: RMeeting[];
}

interface RBBMeetingBoard extends RBuildingBlockBase {
    __component: BuildingBlockType.MeetingBoard;
    isTogether?: boolean;
    meetingContainer?: RMeetingContainer[];
}

export type {
    RBBMeetingBoard,
    RMeetingContainer,
    RMeeting,
    RCreateMeetingData,
    RUpdateMeetingBody,
    RDeleteMeetingBody,
    RCreateMeetingBody,
    RUpdateMeetingData
};
