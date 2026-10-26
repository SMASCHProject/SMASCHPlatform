'use server';

import { Endpoint } from '../../../../constants';
import { getCurrentUserToken } from '../../../auth/authSession';
import { RDeleteMeetingBody } from '../../../types/BuildingBlock';
import { deleteFromCMS } from '../../deleteFromCMS';

const deleteMeeting = async (
    data: RDeleteMeetingBody
): Promise<{ success: boolean; error?: string }> => {
    try {
        const jwt = await getCurrentUserToken();

        if (!jwt) return { success: false, error: 'No JWT' };

        const res = await deleteFromCMS<{ success: boolean }>({
            endpoint: Endpoint.DELETE_MEETING,
            jwt,
            queryOptions: {
                locale: data.locale.toString(),
                tabId: data.tabId.toString(),
                bbId: data.bbId.toString(),
                containerId: data.containerId.toString(),
                meetingId: data.meetingId.toString()
            }
        });

        if (res.success) return { success: res.success };
        else {
            return { success: false, error: res.error?.message };
        }
    } catch (error) {
        return { success: false, error: 'An error occurred while deleting the meeting' };
    }
};

export { deleteMeeting };
