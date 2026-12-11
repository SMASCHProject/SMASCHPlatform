import { parseISO } from 'date-fns';
import { getLogger } from '../../../../logger/logger';
import { removeEmptyValues } from '../../../../utils';
import { mapAuthor } from '../../../User';
import { mapUserGeneratedContent } from '../../../UserGeneratedContent';
import { BBMeetingBoard, Meeting, MeetingContainer } from '../../domain';
import { RBBMeetingBoard, RMeeting, RMeetingContainer } from '../../remote';

const logger = getLogger('mapping');

export const mapMeetingContainer = (meetingContainer: RMeetingContainer): MeetingContainer => {
    const mapMeeting = (m: RMeeting): Meeting => {
        const {
            id,
            meetingTitle,
            meetingDescription,
            additionalInformation,
            date,
            startTime,
            endTime
        } = m;

        return {
            id,
            title: meetingTitle ? mapUserGeneratedContent(meetingTitle) : undefined,
            description: meetingDescription
                ? mapUserGeneratedContent(meetingDescription)
                : undefined,
            meetingType: m.meetingType ?? undefined,
            meetingLink: m.meetingLink ?? undefined,
            location: m.location ?? undefined,
            additionalInformation: additionalInformation
                ? mapUserGeneratedContent(additionalInformation)
                : undefined,
            startTime: startTime ? startTime.slice(0, 5) : undefined,
            endTime: endTime ? endTime.slice(0, 5) : undefined,
            date: date ? parseISO(date) : undefined,
            creator: mapAuthor(m.creator)
        };
    };
    const { id, containerTitle, containerDescription, meetings } = meetingContainer;
    return {
        id,
        containerTitle: containerTitle ?? undefined,
        containerDescription: containerDescription ?? undefined,
        meetings: meetings ? removeEmptyValues(meetings.map(mapMeeting)) : []
    };
};

export const mapBBMeetingBoard = (buildingBlock: RBBMeetingBoard): BBMeetingBoard | undefined => {
    const {
        id,
        __component,
        blockTitle,
        blockDescription,
        isTogether,
        meetingContainer,
        showQrCode
    } = buildingBlock;

    if (!meetingContainer) {
        logger.error({ blockId: id }, 'Meeting board has no container');
        return undefined;
    }

    return {
        id,
        type: __component,
        blockTitle: blockTitle ?? undefined,
        blockDescription: blockDescription ?? undefined,
        isTogether: !!isTogether,
        meetingContainer: meetingContainer.map(mapMeetingContainer),
        showQrCode: !!showQrCode
    };
};
