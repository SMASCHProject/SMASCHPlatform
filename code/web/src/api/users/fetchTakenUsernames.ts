'use server';

import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import { getLogger } from '../../logger/logger';
import { postToCMS } from '../postToCMS';

const logger = getLogger('fetchTakenUsernames');

// Mirrors the CMS cap on `POST /group-account/usernames-taken`.
const MAX_USERNAMES = 50;

/**
 * Live validation for group-account names: which of the given names are already used by any
 * user in the CMS (case- and accent-insensitive) or appear twice in the batch. Teachers/admins
 * only -- the CMS 403s a pupil-group or API-token caller.
 */
export const fetchTakenUsernames = async (usernames: string[]): Promise<{ taken: string[] }> => {
    if (usernames.length === 0) return { taken: [] };

    const jwt = await getCurrentUserToken();
    if (!jwt) return { taken: [] };

    const response = await postToCMS<{ taken: string[] }>({
        endpoint: Endpoint.USERNAMES_TAKEN,
        jwt,
        body: JSON.stringify({ usernames: usernames.slice(0, MAX_USERNAMES) })
    });

    if (!response || response.error || !response.data) {
        logger.error({ err: response?.error }, 'Could not check group-account names');
        return { taken: [] };
    }

    return { taken: response.data.taken };
};
