import { getSessionOrApiToken } from '../../auth/authSession';
import { RImprint } from '../../types/MarkDownText/remote/markdown-text';
import { fetchFromCMS } from '../fetchFromCMS';
import { fetchImprint } from './fetchImprintText';

// The notFound/error split of fetchSchools.test.ts, for the public imprint page.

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

const rImprint = { id: 1, documentId: 'imprint', text: '# Impressum', locale: 'de' } as RImprint;

beforeEach(() => {
    mockedGetSessionOrApiToken.mockResolvedValue('a-token');
});

describe('fetchImprint', () => {
    it('answers the text and locale on success', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: rImprint });

        const response = await fetchImprint();

        expect(response).toEqual({ imprint: { text: '# Impressum', locale: 'de' } });
    });

    it('answers notFound on a 404, without an error', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 404, name: 'NotFoundError', message: 'Not Found' }
        });

        const { imprint, error, notFound } = await fetchImprint();

        expect(imprint).toBeUndefined();
        expect(notFound).toBe(true);
        expect(error).toBeUndefined();
    });

    it('answers error on a 500, not notFound', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { imprint, error, notFound } = await fetchImprint();

        expect(imprint).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error?.status).toBe(500);
    });

    // Neither a session nor STRAPI_API_TOKEN: requireApiToken throws before any request.
    it('answers error when no token is available, not notFound', async () => {
        mockedGetSessionOrApiToken.mockRejectedValueOnce(new Error('STRAPI_API_TOKEN is not set'));

        const { imprint, error, notFound } = await fetchImprint();

        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
        expect(imprint).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error?.message).toContain('STRAPI_API_TOKEN');
    });
});
