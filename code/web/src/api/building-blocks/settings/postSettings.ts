'use server';

import { Endpoint } from '../../../../constants';
import { getCurrentUserToken } from '../../../auth/authSession';
import {
    BBContainerSettings,
    RBBContainerSettings,
    RUpdateSettings
} from '../../../types/BuildingBlock';
import { putToCMS } from '../../putToCMS';

const updatePostSettings = async (
    data: RUpdateSettings
): Promise<{ settings: BBContainerSettings | null; error?: string }> => {
    try {
        const jwt = await getCurrentUserToken();
        if (!jwt) return { settings: null, error: 'No JWT' };

        const filteredData = {
            ...data,
            settings: {
                isVisibleSchool1: data.settings.isVisibleSchool1,
                isEditableSchool1: data.settings.isEditableSchool1,
                isVisibleSchool2: data.settings.isVisibleSchool2,
                isEditableSchool2: data.settings.isEditableSchool2,
                isAdminConfirm: data.settings.isAdminConfirm
            }
        };

        const res = await putToCMS<RBBContainerSettings>({
            endpoint: Endpoint.SETTINGS_POST,
            jwt,
            body: JSON.stringify(filteredData)
        });

        if (res.error) {
            return { settings: null, error: res.error.message };
        } else {
            return { settings: res.data, error: undefined };
        }
    } catch (error) {
        return { settings: null, error: 'An error occurred while updating post settings' };
    }
};

export { updatePostSettings };
