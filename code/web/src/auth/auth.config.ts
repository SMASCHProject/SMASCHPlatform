import NextAuth, { CredentialsSignin } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { LoginError } from '../utils/loginUtils';
import { jwtCallback, sessionCallback } from './authCallbacks';
import { authLogger } from './authLogger';
import { loginWithCredentials } from './loginWithCredentials';
import { SESSION_COOKIE_NAME } from './sessionCookie';

// LoginScreen matches on these codes -- keep them the shared enum, not a second literal.
class UnconfirmedError extends CredentialsSignin {
    code = LoginError.Unconfirmed;
}

class UnavailableError extends CredentialsSignin {
    code = LoginError.Unavailable;
}

/*
Teachers log in with an email, group accounts with a username. Strapi takes both as `identifier`,
so the field name is the only difference between the two providers.
*/
const credentialsLogin = ({
    id,
    name,
    identifierField
}: {
    id: string;
    name: string;
    identifierField: 'email' | 'username';
}) =>
    CredentialsProvider({
        id,
        name,
        type: 'credentials',
        credentials: {
            [identifierField]: { type: 'text' },
            password: { type: 'password' }
        },
        authorize: async (credentials) => {
            const outcome = await loginWithCredentials(
                credentials?.[identifierField],
                credentials?.password
            );

            if ('user' in outcome) return outcome.user;
            if (outcome.error === 'unconfirmed') {
                throw new UnconfirmedError('Email is not confirmed');
            }
            if (outcome.error === 'unavailable') {
                throw new UnavailableError('CMS unavailable');
            }
            return null;
        }
    });

export const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        credentialsLogin({ id: 'email-login', name: 'Teacher Login', identifierField: 'email' }),
        credentialsLogin({
            id: 'username-login',
            name: 'Group Login',
            identifierField: 'username'
        })
    ],
    secret: process.env.SECRET,
    session: {
        strategy: 'jwt',
        maxAge: 1 * 60 * 60 * 24 // 1 day
    },
    cookies: {
        sessionToken: { name: SESSION_COOKIE_NAME }
    },
    callbacks: {
        // The session is exposed to the browser via /api/auth/session. Only the user id crosses
        // that boundary; the Strapi jwt stays in the encrypted cookie payload and is read
        // server-side through getToken() (see authSession.ts).
        session: sessionCallback,
        jwt: jwtCallback
    },
    pages: {
        signIn: '/login',
        signOut: '/logout',
        error: '/login'
    },
    debug: process.env.APP_ENV === 'development',
    logger: authLogger
});
