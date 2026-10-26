'use server';

import { Endpoint } from '../../../../constants';
import { requireCurrentUserToken } from '../../../auth/authSession';
import {
    BBContainerSettings,
    RBBContainerSettings,
    RUpdateSettings
} from '../../../types/BuildingBlock';
import { putToCMS } from '../../putToCMS';

const updateReflectionQuestionSettings = async (
    data: RUpdateSettings
): Promise<{ settings: BBContainerSettings | null; error?: string }> => {
    try {
        const jwt = await requireCurrentUserToken();

        const res = await putToCMS<RBBContainerSettings>({
            endpoint: Endpoint.SETTINGS_RF,
            jwt,
            body: JSON.stringify(data)
        });

        if (res.error) {
            return { settings: null, error: res.error.message };
        } else {
            return { settings: res.data, error: undefined };
        }
    } catch (error) {
        return {
            settings: null,
            error: 'An error occurred while updating reflection question settings'
        };
    }
};

export { updateReflectionQuestionSettings };
