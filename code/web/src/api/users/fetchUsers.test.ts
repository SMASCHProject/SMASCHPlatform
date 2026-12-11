import { getCurrentUserToken, requireCurrentUserToken } from '../../auth/authSession';
import { rUser } from '../../tests';
import { fetchFromCMS } from '../fetchFromCMS';
import { fetchCurrentUser, fetchUser } from './fetchUsers';

jest.mock('../fetchFromCMS', () => ({
    fetchFromCMS: jest.fn()
}));

jest.mock('../../auth/authSession', () => ({
    getCurrentUserToken: jest.fn(),
    requireCurrentUserToken: jest.fn()
}));

const mockedFetchFromCMS = fetchFromCMS as jest.MockedFunction<typeof fetchFromCMS>;
const mockedGetCurrentUserToken = getCurrentUserToken as jest.MockedFunction<
    typeof getCurrentUserToken
>;
const mockedRequireCurrentUserToken = requireCurrentUserToken as jest.MockedFunction<
    typeof requireCurrentUserToken
>;

beforeEach(() => {
    mockedGetCurrentUserToken.mockResolvedValue('a-token');
    mockedRequireCurrentUserToken.mockResolvedValue('a-token');
});

// The notFound/error split of fetchSchools.test.ts, for the profile page.
describe('fetchUser', () => {
    it('maps the user on success', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: rUser() });

        const { user, error, notFound } = await fetchUser(7);

        expect(user?.id).toBe(7);
        expect(error).toBeUndefined();
        expect(notFound).toBeUndefined();
    });

    it('answers notFound on a 404, without an error', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 404, name: 'NotFoundError', message: 'Not Found' }
        });

        const { user, error, notFound } = await fetchUser(7);

        expect(user).toBeUndefined();
        expect(notFound).toBe(true);
        expect(error).toBeUndefined();
    });

    // users-permissions answers an unknown id with 204, which requestToCMS turns into data: null.
    it('answers notFound on data: null without an error', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: null });

        const { notFound, error } = await fetchUser(7);

        expect(notFound).toBe(true);
        expect(error).toBeUndefined();
    });

    it('answers error on a 500, not notFound', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { user, error, notFound } = await fetchUser(7);

        expect(user).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error?.status).toBe(500);
    });

    it('answers error when the mapper rejects the record, not notFound', async () => {
        // A teacher without a lastname exists in the CMS but cannot be mapped.
        mockedFetchFromCMS.mockResolvedValueOnce({ data: rUser({ lastname: null }) });

        const { user, error, notFound } = await fetchUser(7);

        expect(user).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error?.message).toContain('Mandatory information is missing');
    });

    it('answers error without a session and does not reach the CMS', async () => {
        mockedRequireCurrentUserToken.mockRejectedValueOnce(new Error('Not authenticated'));

        const { user, error, notFound } = await fetchUser(7);

        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
        expect(user).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error).toBeDefined();
    });
});

describe('fetchCurrentUser', () => {
    it('maps the user on success', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: rUser() });

        const { user, error, sessionExpired } = await fetchCurrentUser();

        expect(user?.id).toBe(7);
        expect(error).toBeUndefined();
        expect(sessionExpired).toBeUndefined();
    });

    it('answers no user and no error without a session', async () => {
        mockedGetCurrentUserToken.mockResolvedValueOnce(undefined);

        const response = await fetchCurrentUser();

        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
        expect(response).toEqual({ user: undefined });
    });

    it('answers sessionExpired when the CMS rejects the jwt with 401', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: {
                status: 401,
                name: 'UnauthorizedError',
                message: 'Missing or invalid credentials'
            }
        });

        const { user, error, sessionExpired } = await fetchCurrentUser();

        expect(user).toBeUndefined();
        expect(sessionExpired).toBe(true);
        expect(error).toBeUndefined();
    });

    it('answers error on any other failure', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { user, error, sessionExpired } = await fetchCurrentUser();

        expect(user).toBeUndefined();
        expect(sessionExpired).toBeUndefined();
        expect(error?.code).toBe(500);
    });

    // Every page under (smasch) awaits this call and throws on `error` itself. A mapper throw
    // that escapes instead skips that handling and its message.
    it('answers error when the mapper rejects the own user, instead of throwing', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: rUser({ lastname: null }) });

        const { user, error, sessionExpired } = await fetchCurrentUser();

        expect(user).toBeUndefined();
        expect(sessionExpired).toBeUndefined();
        expect(error?.message).toContain('Mandatory information is missing');
    });
});
