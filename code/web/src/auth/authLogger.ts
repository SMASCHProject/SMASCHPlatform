import type { NextAuthConfig } from 'next-auth';
import { getLogger } from '../logger/logger';

const logger = getLogger('auth');

/**
 * Auth.js logs every session cookie it cannot decrypt as `JWTSessionError: no matching decryption
 * secret`, with a stack trace of some 30 lines per request. The cause is almost always harmless:
 * the browser still holds a cookie signed with another `SECRET` (an earlier setup, another app on
 * the same localhost port). The user lands on the login page, and logging in replaces the cookie.
 * That case gets one line that says so. A failed login (`CredentialsSignin`) is logged once already
 * by loginWithCredentials. Every other error keeps its full detail.
 */
export const authLogger: NextAuthConfig['logger'] = {
    error(error) {
        const { type } = error as { type?: string };
        // A wrong email, username or password. loginWithCredentials already logs why ("Login
        // failed." with the CMS status); the stack trace adds nothing.
        if (type === 'CredentialsSignin') return;
        if (type === 'JWTSessionError') {
            logger.warn(
                'Session cookie could not be decrypted, probably an old login from before a change ' +
                    'of SECRET. The user is sent to the login; logging in replaces the cookie. ' +
                    'Locally you can also delete the cookies for localhost.'
            );
            return;
        }
        logger.error({ err: error }, 'Auth.js error');
    }
};
