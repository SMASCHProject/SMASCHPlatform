'use server';

import { Endpoint } from '../../../constants';
import { requireCurrentUserToken } from '../../auth/authSession';
import { RProtopractice } from '../../types/Protopractice';
import { deleteFromCMS } from '../deleteFromCMS';

const deleteProtopractice = async (ppId: string): Promise<{ success: boolean; error?: string }> => {
    try {
        const jwt = await requireCurrentUserToken();
        const { success } = await deleteFromCMS<RProtopractice>({
            endpoint: Endpoint.PROTOPRACTICES,
            id: ppId,
            jwt
        });
        return { success };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
};

export { deleteProtopractice };
