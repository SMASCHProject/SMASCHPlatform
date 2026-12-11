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
type LoginOutcome = { user: User } | { error: 'unconfirmed' | 'failed' | 'unavailable' };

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
        logger.error({ err: error }, 'Login failed: STRAPI_API_TOKEN is not set.');
        return { error: 'unavailable' };
    }

    const response = await postToCMS<{ user: RUser; jwt: string }>({
        endpoint: Endpoint.EXTERNAL_LOGIN,
        body: JSON.stringify({ identifier, password }),
        jwt: apiToken
    });

    if (!response.data || response.error) {
        logger.error({ err: response.error }, 'Login failed.');
        // Strapi answers every rejected login (wrong password, blocked, unconfirmed) with 400.
        // Anything else is the CMS or its token failing, which a user must not read as a typo.
        if (response.error?.status !== 400) return { error: 'unavailable' };
        return { error: isUnconfirmedEmailError(response.error) ? 'unconfirmed' : 'failed' };
    }

    // as defined in the User interface in next-auth.d.ts
    return { user: { id: response.data.user.id.toString(), jwt: response.data.jwt } };
};
