import type { User } from 'next-auth';
import { Endpoint } from '../../constants';
import { postToCMS } from '../api/postToCMS';
import { getLogger } from '../logger/logger';
import { RUser } from '../types/User';
import { requireApiToken } from './apiToken';
import { isUnconfirmedEmailError } from './authError';

const logger = getLogger('login');

/*
Shared body of both credentials providers -- they differ only in the field the identifier comes
from. Returns an outcome instead of throwing or returning null, so this stays free of next-auth
value imports and therefore testable; auth.config.ts translates the outcome into what NextAuth
expects.
*/
type LoginOutcome = { user: User } | { error: 'unconfirmed' | 'failed' };

export const loginWithCredentials = async (
    identifier: unknown,
    password: unknown
): Promise<LoginOutcome> => {
    if (!identifier || !password) {
        logger.error('No credentials provided.');
        return { error: 'failed' };
    }

    let apiToken: string;
    try {
        apiToken = requireApiToken();
    } catch (error) {
        logger.error({ err: error }, 'Login failed.');
        return { error: 'failed' };
    }

    const response = await postToCMS<{ user: RUser; jwt: string }>({
        endpoint: Endpoint.EXTERNAL_LOGIN,
        body: JSON.stringify({ identifier, password }),
        jwt: apiToken
    });

    if (!response.data || response.error) {
        logger.error({ err: response.error }, 'Login failed.');
        return { error: isUnconfirmedEmailError(response.error) ? 'unconfirmed' : 'failed' };
    }

    // as defined in the User interface in next-auth.d.ts
    return { user: { id: response.data.user.id.toString(), jwt: response.data.jwt } };
};
