import { getToken } from 'next-auth/jwt';
import { headers } from 'next/headers';
import {
    getCurrentUserId,
    getCurrentUserToken,
    getSessionOrApiToken,
    NotAuthenticatedError,
    requireCurrentUserToken
} from './authSession';
import { SESSION_COOKIE_NAME } from './sessionCookie';

/*
The helpers read the Strapi jwt straight out of the encrypted cookie payload (getToken), because
the client-facing session no longer carries it. Two things must stay in sync for that to work:
the cookie name passed to getToken() has to be the one auth.config.ts writes, and the payload
shape ({ user: { id, jwt } }) has to be what the jwt callback stores. Both are pinned here.

jest.setup.js mocks this module globally for component tests -- here the real implementation
runs against a mocked getToken(). `server-only` is mapped to a stub in jest.config.js.
*/
jest.unmock('./authSession');
jest.mock('next-auth/jwt', () => ({ getToken: jest.fn() }));
jest.mock('next/headers', () => ({ headers: jest.fn() }));

const getTokenMock = getToken as jest.Mock;
const headersMock = headers as jest.Mock;

const requestHeaders = { cookie: 'authjs.session-token=encrypted' };

describe('authSession helpers', () => {
    const originalApiToken = process.env.STRAPI_API_TOKEN;

    beforeEach(() => {
        headersMock.mockResolvedValue(requestHeaders);
    });

    afterEach(() => {
        process.env.STRAPI_API_TOKEN = originalApiToken;
    });

    it('reads the token with the pinned cookie name and the request headers', async () => {
        getTokenMock.mockResolvedValue(null);

        await getCurrentUserToken();

        expect(getTokenMock).toHaveBeenCalledWith({
            req: { headers: requestHeaders },
            secret: expect.any(String),
            cookieName: SESSION_COOKIE_NAME
        });
    });

    describe('without a session (getToken returns null)', () => {
        beforeEach(() => getTokenMock.mockResolvedValue(null));

        it('getCurrentUserToken returns undefined', async () => {
            await expect(getCurrentUserToken()).resolves.toBeUndefined();
        });

        it('getCurrentUserId returns undefined', async () => {
            await expect(getCurrentUserId()).resolves.toBeUndefined();
        });

        it('requireCurrentUserToken throws NotAuthenticatedError', async () => {
            await expect(requireCurrentUserToken()).rejects.toThrow(NotAuthenticatedError);
        });

        // The CMS keeps the public role empty: a request without a session must carry the API
        // token, never `Authorization: Bearer `.
        it('getSessionOrApiToken falls back to the API token', async () => {
            process.env.STRAPI_API_TOKEN = 'api-token';

            await expect(getSessionOrApiToken()).resolves.toBe('api-token');
        });

        it('getSessionOrApiToken throws instead of sending an empty token', async () => {
            process.env.STRAPI_API_TOKEN = '';

            await expect(getSessionOrApiToken()).rejects.toThrow('No API token');
        });
    });

    describe('with a full session token', () => {
        beforeEach(() => getTokenMock.mockResolvedValue({ user: { id: '7', jwt: 'strapi-jwt' } }));

        it('getCurrentUserToken returns the Strapi jwt', async () => {
            await expect(getCurrentUserToken()).resolves.toBe('strapi-jwt');
        });

        it('getCurrentUserId returns the user id', async () => {
            await expect(getCurrentUserId()).resolves.toBe('7');
        });

        it('requireCurrentUserToken returns the Strapi jwt', async () => {
            await expect(requireCurrentUserToken()).resolves.toBe('strapi-jwt');
        });

        it('getSessionOrApiToken prefers the Strapi jwt over the API token', async () => {
            process.env.STRAPI_API_TOKEN = 'api-token';

            await expect(getSessionOrApiToken()).resolves.toBe('strapi-jwt');
        });
    });

    describe('with an incomplete token payload', () => {
        it('requireCurrentUserToken throws when the jwt is missing', async () => {
            getTokenMock.mockResolvedValue({ user: { id: '7' } });

            await expect(requireCurrentUserToken()).rejects.toThrow(NotAuthenticatedError);
        });

        it('requireCurrentUserToken throws when the jwt is empty', async () => {
            // An empty string used to go out as `Authorization: Bearer ` -- the public role.
            getTokenMock.mockResolvedValue({ user: { id: '7', jwt: '' } });

            await expect(requireCurrentUserToken()).rejects.toThrow(NotAuthenticatedError);
        });
    });
});
