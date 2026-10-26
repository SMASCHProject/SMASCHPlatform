import { getSessionOrApiToken } from '../../auth/authSession';
import { RPrivacy } from '../../types/MarkDownText/remote/markdown-text';
import { fetchFromCMS } from '../fetchFromCMS';
import { fetchPrivacy } from './fetchPrivacyText';

// The notFound/error split of fetchSchools.test.ts, for the public privacy page.

jest.mock('../fetchFromCMS', () => ({
    fetchFromCMS: jest.fn()
}));

jest.mock('../../auth/authSession', () => ({
    getSessionOrApiToken: jest.fn()
}));

const mockedFetchFromCMS = fetchFromCMS as jest.MockedFunction<typeof fetchFromCMS>;
const mockedGetSessionOrApiToken = getSessionOrApiToken as jest.MockedFunction<
    typeof getSessionOrApiToken
>;

const rPrivacy = { id: 1, documentId: 'privacy', text: '# Datenschutz', locale: 'de' } as RPrivacy;

beforeEach(() => {
    mockedGetSessionOrApiToken.mockResolvedValue('a-token');
});

describe('fetchPrivacy', () => {
    it('answers the text and locale on success', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: rPrivacy });

        const response = await fetchPrivacy({});

        expect(response).toEqual({ privacy: { text: '# Datenschutz', locale: 'de' } });
    });

    it('answers notFound on a 404, without an error', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 404, name: 'NotFoundError', message: 'Not Found' }
        });

        const { privacy, error, notFound } = await fetchPrivacy({});

        expect(privacy).toBeUndefined();
        expect(notFound).toBe(true);
        expect(error).toBeUndefined();
    });

    it('answers error on a 500, not notFound', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { privacy, error, notFound } = await fetchPrivacy({});

        expect(privacy).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error?.status).toBe(500);
    });

    // Neither a session nor STRAPI_API_TOKEN: requireApiToken throws before any request.
    it('answers error when no token is available, not notFound', async () => {
        mockedGetSessionOrApiToken.mockRejectedValueOnce(new Error('STRAPI_API_TOKEN is not set'));

        const { privacy, error, notFound } = await fetchPrivacy({});

        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
        expect(privacy).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error?.message).toContain('STRAPI_API_TOKEN');
    });
});
