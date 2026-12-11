'use server';

import { Endpoint } from '../../../../constants';
import { getCurrentUserToken } from '../../../auth/authSession';
import {
    MeetingContainer,
    RCreateMeetingBody,
    RMeetingContainer
} from '../../../types/BuildingBlock';
import { mapMeetingContainer } from '../../../types/BuildingBlock/mapping/meeting-board/mapBBMeetingBoard';
import { postToCMS } from '../../postToCMS';

const addMeeting = async (
    data: RCreateMeetingBody
): Promise<{ meetingContainer: MeetingContainer | null; error?: string }> => {
    try {
        const jwt = await getCurrentUserToken();

        if (!jwt) return { meetingContainer: null, error: 'No JWT' };

        const res = await postToCMS<RMeetingContainer>({
            endpoint: Endpoint.ADD_MEETING,
            jwt,
            body: JSON.stringify(data)
        });

        if (res.data) return { meetingContainer: mapMeetingContainer(res.data) };
        else {
            return { meetingContainer: null, error: res.error?.message };
        }
    } catch (error) {
        return { meetingContainer: null, error: 'An error occurred while adding a meeting' };
    }
};

export { addMeeting };
