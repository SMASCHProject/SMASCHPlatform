import { createUser } from './createUser';
import { postToCMS } from '../postToCMS';
import { RCreateUserBody } from '../../types/User';

jest.mock('../postToCMS', () => ({ postToCMS: jest.fn() }));

const postToCMSMock = postToCMS as jest.Mock;

const body = {
    email: 'new@example.org',
    username: 'new@example.org',
    password: 'secret123',
    firstname: 'New',
    lastname: 'Teacher',
    pronouns: 'pronouns_they',
    school: { set: ['1'] }
} as unknown as RCreateUserBody;

/*
The signup screen is a client component. With email confirmation disabled in the CMS, Strapi's
register answer carries a fresh login token (`{ jwt, user }`) -- nothing of it may be returned.
*/
describe('createUser', () => {
    const originalToken = process.env.STRAPI_API_TOKEN;

    beforeEach(() => {
        process.env.STRAPI_API_TOKEN = 'the-api-token';
    });

    afterEach(() => {
        process.env.STRAPI_API_TOKEN = originalToken;
    });

    it('registers with the API token and returns no part of the CMS answer', async () => {
        postToCMSMock.mockResolvedValue({
            data: { jwt: 'fresh-login-token', user: { id: 12, email: 'new@example.org' } }
        });

        const result = await createUser(body);

        expect(result).toEqual({ ok: true });
        expect(postToCMSMock).toHaveBeenCalledWith(
            expect.objectContaining({ jwt: 'the-api-token', body: JSON.stringify(body) })
        );
    });

    it('reports a CMS error', async () => {
        postToCMSMock.mockResolvedValue({
            data: null,
            error: { name: 'RequestFailedError', status: 400, message: 'Email already taken' }
        });

        expect(await createUser(body)).toEqual({ ok: false, error: 'Email already taken' });
    });

    it('fails without reaching the CMS when there is no API token', async () => {
        delete process.env.STRAPI_API_TOKEN;

        expect(await createUser(body)).toEqual({ ok: false, error: 'No API token' });
        expect(postToCMSMock).not.toHaveBeenCalled();
    });
});
