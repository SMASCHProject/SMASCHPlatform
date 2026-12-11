'use server';

import { Endpoint } from '../../../../constants';
import { getCurrentUserToken } from '../../../auth/authSession';
import {
    MeetingContainer,
    RMeetingContainer,
    RUpdateMeetingBody
} from '../../../types/BuildingBlock';
import { mapMeetingContainer } from '../../../types/BuildingBlock/mapping/meeting-board/mapBBMeetingBoard';
import { putToCMS } from '../../putToCMS';

const updateMeeting = async (
    data: RUpdateMeetingBody
): Promise<{ meetingContainer: MeetingContainer | null; error?: string }> => {
    try {
        const jwt = await getCurrentUserToken();

        if (!jwt) return { meetingContainer: null, error: 'No JWT' };

        const res = await putToCMS<RMeetingContainer>({
            endpoint: Endpoint.EDIT_MEETING,
            jwt,
            body: JSON.stringify(data)
        });

        if (res.data) return { meetingContainer: mapMeetingContainer(res.data) };
        else {
            return { meetingContainer: null, error: res.error?.message };
        }
    } catch (error) {
        return {
            meetingContainer: null,
            error: JSON.stringify(error) || 'An error occurred while updating the meeting.'
        };
    }
};

export { updateMeeting };
