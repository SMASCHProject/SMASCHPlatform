import 'server-only';

import { getToken, JWT } from 'next-auth/jwt';
import { headers } from 'next/headers';
import { requireApiToken } from './apiToken';
import { SESSION_COOKIE_NAME } from './sessionCookie';

/**
 * Decodes the NextAuth session cookie and returns the full token payload.
 *
 * Unlike `auth()`, this bypasses the session callback and therefore still contains the Strapi
 * jwt, which is deliberately stripped from the client-facing session (see `auth.config.ts`).
 * Expired cookies fail validation and yield `null`.
 */
async function getSessionToken(): Promise<JWT | null> {
    return getToken({
        req: { headers: await headers() },
        secret: process.env.SECRET ?? '',
        cookieName: SESSION_COOKIE_NAME
    });
}

export async function getCurrentUserToken(): Promise<string | undefined> {
    const token = await getSessionToken();
    return token?.user?.jwt;
}

export async function getCurrentUserId(): Promise<string | undefined> {
    const token = await getSessionToken();
    return token?.user?.id;
}

export class NotAuthenticatedError extends Error {
    constructor() {
        super('Not authenticated');
        this.name = 'NotAuthenticatedError';
    }
}

/**
 * For server actions that only make sense with a logged-in user. Throws instead of falling back
 * to an empty token: a request with `Authorization: Bearer ` used to go out as the public role and
 * fail somewhere in the CMS with a misleading error.
 */
export async function requireCurrentUserToken(): Promise<string> {
    const jwt = await getCurrentUserToken();
    if (!jwt) throw new NotAuthenticatedError();
    return jwt;
}

/**
 * For requests that also run without a session (imprint, privacy, email confirmation): the user
 * jwt when there is one, otherwise the API token. Never an empty token -- the CMS keeps the
 * public role empty, so every request without a session has to go through the API token and its
 * scope (`docs/de/10-entwicklung/berechtigungen.md`, "API-Token").
 */
export async function getSessionOrApiToken(): Promise<string> {
    return (await getCurrentUserToken()) || requireApiToken();
}
