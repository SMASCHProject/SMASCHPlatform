import { postToCMS } from '../api/postToCMS';
import { loginWithCredentials } from './loginWithCredentials';

jest.mock('../api/postToCMS', () => ({ postToCMS: jest.fn() }));

const postToCMSMock = postToCMS as jest.Mock;

/*
The two credentials providers in auth.config.ts differ only in the field the identifier comes
from. This is their shared body, split out so it can be tested at all -- auth.config.ts itself
does not load under Jest because next-auth is ESM.
*/
describe('loginWithCredentials', () => {
    const originalToken = process.env.STRAPI_API_TOKEN;

    beforeEach(() => {
        process.env.STRAPI_API_TOKEN = 'the-api-token';
    });

    afterEach(() => {
        process.env.STRAPI_API_TOKEN = originalToken;
    });

    it('maps a successful login to the session user', async () => {
        postToCMSMock.mockResolvedValue({ data: { user: { id: 7 }, jwt: 'strapi-jwt' } });

        expect(await loginWithCredentials('teacher@example.org', 'pw')).toEqual({
            user: { id: '7', jwt: 'strapi-jwt' }
        });
    });

    it('reports an unconfirmed email as its own outcome', async () => {
        postToCMSMock.mockResolvedValue({
            data: null,
            error: {
                name: 'RequestFailedError',
                status: 400,
                message: 'Request failed with status code 400',
                details: 'Your account email is not confirmed'
            }
        });

        expect(await loginWithCredentials('teacher@example.org', 'pw')).toEqual({
            error: 'unconfirmed'
        });
    });

    it('reports any other CMS error as a plain failure', async () => {
        postToCMSMock.mockResolvedValue({
            data: null,
            error: {
                name: 'RequestFailedError',
                status: 400,
                message: 'Request failed with status code 400',
                details: 'Invalid identifier or password'
            }
        });

        expect(await loginWithCredentials('teacher@example.org', 'wrong')).toEqual({
            error: 'failed'
        });
    });

    // A non-JSON error body leaves details undefined -- this used to throw inside authorize.
    it('survives an error without details', async () => {
        postToCMSMock.mockResolvedValue({
            data: null,
            error: { name: 'RequestFailedError', status: 400, message: 'Bad request' }
        });

        expect(await loginWithCredentials('teacher@example.org', 'pw')).toEqual({
            error: 'failed'
        });
    });

    // Only a 400 is the CMS rejecting the credentials; the rest must not read as a wrong password.
    it.each([
        ['a network error', 0],
        ['a rejected API token', 401],
        ['rate limiting', 429],
        ['a CMS failure', 502]
    ])('reports %s as unavailable', async (_case, status) => {
        postToCMSMock.mockResolvedValue({
            data: null,
            error: { name: 'RequestFailedError', status, message: 'Request failed' }
        });

        expect(await loginWithCredentials('teacher@example.org', 'pw')).toEqual({
            error: 'unavailable'
        });
    });

    it.each([
        ['no identifier', undefined, 'pw'],
        ['no password', 'teacher@example.org', undefined],
        ['an empty identifier', '', 'pw']
    ])('fails without reaching the CMS on %s', async (_case, identifier, password) => {
        expect(await loginWithCredentials(identifier, password)).toEqual({ error: 'failed' });
        expect(postToCMSMock).not.toHaveBeenCalled();
    });

    // An empty token would run as the CMS's public role, which is empty.
    it('reports unavailable without reaching the CMS when there is no API token', async () => {
        delete process.env.STRAPI_API_TOKEN;

        expect(await loginWithCredentials('teacher@example.org', 'pw')).toEqual({
            error: 'unavailable'
        });
        expect(postToCMSMock).not.toHaveBeenCalled();
    });

    it('logs in with the API token', async () => {
        postToCMSMock.mockResolvedValue({ data: { user: { id: 7 }, jwt: 'strapi-jwt' } });

        await loginWithCredentials('teacher@example.org', 'pw');

        expect(postToCMSMock).toHaveBeenCalledWith(
            expect.objectContaining({ jwt: 'the-api-token' })
        );
    });
});
