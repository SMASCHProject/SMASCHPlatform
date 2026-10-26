'use server';

import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import { RCreateProtopracticeBody, RProtopractice } from '../../types/Protopractice';
import { putToCMS } from '../putToCMS';

const updateProtopractice = async (
    ppId: string,
    data: Pick<RCreateProtopracticeBody, 'base'>
): Promise<{ protopractice: RProtopractice | null; error?: string }> => {
    try {
        const jwt = await getCurrentUserToken();
        if (!jwt) return { protopractice: null, error: 'User is not authenticated' };

        const res = await putToCMS<RProtopractice>({
            endpoint: Endpoint.PROTOPRACTICES,
            id: ppId,
            jwt,
            body: JSON.stringify({ data })
        });
        if (res.data) return { protopractice: res.data };
        else {
            return { protopractice: null, error: res.error?.message };
        }
    } catch (error) {
        return { protopractice: null, error: (error as Error).message };
    }
};

const finishProtopractice = async (
    ppId: string
): Promise<{ protopracticeId: string | null; error?: string }> => {
    try {
        const jwt = await getCurrentUserToken();
        if (!jwt) return { protopracticeId: null, error: 'User is not authenticated' };

        const res = await putToCMS<RProtopractice>({
            endpoint: Endpoint.PROTOPRACTICES,
            id: ppId,
            jwt,
            body: JSON.stringify({ data: { isFinished: true } })
        });
        if (res.data) return { protopracticeId: res.data.documentId };
        else {
            return { protopracticeId: null, error: res.error?.message };
        }
    } catch (error) {
        return { protopracticeId: null, error: (error as Error).message };
    }
};

const continueProtopractice = async (
    ppId: string
): Promise<{ protopracticeId: string | null; error?: string }> => {
    try {
        const jwt = await getCurrentUserToken();
        if (!jwt) return { protopracticeId: null, error: 'User is not authenticated' };

        const res = await putToCMS<RProtopractice>({
            endpoint: Endpoint.PROTOPRACTICES,
            id: ppId,
            jwt,
            body: JSON.stringify({ data: { isFinished: false } })
        });
        if (res.data) return { protopracticeId: res.data.documentId };
        else {
            return { protopracticeId: null, error: res.error?.message };
        }
    } catch (error) {
        return { protopracticeId: null, error: (error as Error).message };
    }
};

export { updateProtopractice, finishProtopractice, continueProtopractice };
