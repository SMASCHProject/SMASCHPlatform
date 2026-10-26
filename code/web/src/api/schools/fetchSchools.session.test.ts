import { mockLogger } from '../../tests';
import { fetchFromCMS } from '../fetchFromCMS';
import { fetchSchools, fetchSignupSchools } from './fetchSchools';

/*
Without a session only the signup dropdown may reach the CMS, and only through a query nobody can
shape. `fetchSchools` is a server action with caller-chosen options; its old fallback to the API
token let a logged-out visitor read every school with its members.
*/

jest.mock('../fetchFromCMS', () => ({
    fetchFromCMS: jest.fn()
}));

jest.mock('../../auth/authSession', () => ({
    getCurrentUserToken: () => Promise.resolve(undefined)
}));

const mockedFetchFromCMS = fetchFromCMS as jest.MockedFunction<typeof fetchFromCMS>;

const originalToken = process.env.STRAPI_API_TOKEN;

beforeEach(() => {
    mockedFetchFromCMS.mockReset();
    process.env.STRAPI_API_TOKEN = 'the-api-token';
});

afterAll(() => {
    process.env.STRAPI_API_TOKEN = originalToken;
});

describe('fetchSchools without a session', () => {
    it('does not fall back to the API token', async () => {
        const { schools, error } = await fetchSchools({ populate: ['members'] });

        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
        expect(schools).toEqual([]);
        expect(error).toBeDefined();
    });
});

describe('fetchSignupSchools', () => {
    it('reads with the API token and no caller options', async () => {
        const schools = [{ id: 1, documentId: 'school-1', name: 'Schule' }];
        mockedFetchFromCMS.mockResolvedValueOnce({ data: schools });

        const response = await fetchSignupSchools();

        expect(response.schools).toEqual(schools);
        expect(mockedFetchFromCMS).toHaveBeenCalledWith(
            expect.objectContaining({ jwt: 'the-api-token' })
        );
        expect(mockedFetchFromCMS.mock.calls[0][0]).not.toHaveProperty('queryOptions');
    });

    it('answers an empty list with the error when the CMS fails', async () => {
        const error = { status: 500, name: 'InternalServerError', message: 'boom' };
        mockedFetchFromCMS.mockResolvedValueOnce({ data: null, error });

        const response = await fetchSignupSchools();

        expect(response).toEqual({ schools: [], error });
    });

    it('logs the CMS failure', async () => {
        const error = { status: 500, name: 'InternalServerError', message: 'boom' };
        mockedFetchFromCMS.mockResolvedValueOnce({ data: null, error });

        await fetchSignupSchools();

        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ err: error }),
            expect.any(String)
        );
    });

    it('answers an empty list with an error, without calling the CMS, when no API token is set', async () => {
        delete process.env.STRAPI_API_TOKEN;

        const { schools, error } = await fetchSignupSchools();

        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
        expect(schools).toEqual([]);
        expect(error).toBeDefined();
    });
});
