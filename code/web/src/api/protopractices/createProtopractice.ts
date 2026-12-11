'use server';

import { Endpoint } from '../../../constants';
import { postToCMS } from '../postToCMS';
import { getCurrentUserToken } from '../../auth/authSession';
import { RCreateProtopracticeBody, RProtopractice } from '../../types/Protopractice';

// The CMS rejects a taken group-account name with a 400 and this exact message in
// `error.details` (the slot `requestToCMS` puts the real Strapi `error.message` in).
const isUsernameTakenError = (status?: number, details?: string) =>
    status === 400 && details === 'USERNAME_TAKEN';

const createProtopractice = async (
    data: RCreateProtopracticeBody
): Promise<{ protopracticeId: string | null; error?: string; usernameTaken?: boolean }> => {
    try {
        const jwt = await getCurrentUserToken();
        if (!jwt) return { protopracticeId: null, error: 'User is not authenticated' };
        const res = await postToCMS<RProtopractice>({
            endpoint: Endpoint.PROTOPRACTICES,
            jwt,
            body: JSON.stringify(data)
        });
        if (res.data) return { protopracticeId: res.data.documentId };
        else {
            return {
                protopracticeId: null,
                error: res.error?.message,
                usernameTaken: isUsernameTakenError(res.error?.status, res.error?.details)
            };
        }
    } catch (error) {
        return { protopracticeId: null, error: (error as Error).message };
    }
};

export { createProtopractice };
