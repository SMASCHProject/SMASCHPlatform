import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import { mockLogger, rLanguage } from '../../tests';
import { fetchFromCMS } from '../fetchFromCMS';
import { fetchLanguages } from './fetchLanguages';

/*
The language options of the profile and school edit forms. With a locale the CMS answers in that
locale; without one the entries come with all their localizations.
*/

jest.mock('../fetchFromCMS', () => ({
    fetchFromCMS: jest.fn()
}));

jest.mock('../../auth/authSession', () => ({
    getCurrentUserToken: jest.fn()
}));

const mockedFetchFromCMS = fetchFromCMS as jest.MockedFunction<typeof fetchFromCMS>;
const mockedGetCurrentUserToken = getCurrentUserToken as jest.MockedFunction<
    typeof getCurrentUserToken
>;

beforeEach(() => {
    mockedGetCurrentUserToken.mockResolvedValue('a-token');
});

describe('fetchLanguages', () => {
    it('maps the languages on success', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [rLanguage(), rLanguage({ id: 2, documentId: 'lang-2', name: 'Polnisch' })]
        });

        const { languages, error } = await fetchLanguages();

        expect(languages.map(({ name }) => name)).toEqual(['Deutsch', 'Polnisch']);
        expect(error).toBeUndefined();
    });

    it('asks the languages endpoint in the given locale', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [] });

        await fetchLanguages('pl');

        expect(mockedFetchFromCMS).toHaveBeenCalledWith(
            expect.objectContaining({
                endpoint: Endpoint.LANGUAGES,
                queryOptions: { locale: 'pl' },
                jwt: 'a-token'
            })
        );
    });

    it('populates the localizations when no locale is given', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [] });

        await fetchLanguages();

        expect(mockedFetchFromCMS).toHaveBeenCalledWith(
            expect.objectContaining({
                endpoint: Endpoint.LANGUAGES,
                queryOptions: { populate: ['localizations'] }
            })
        );
    });

    it('answers an empty list and passes the error on when the CMS fails', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { languages, error } = await fetchLanguages();

        expect(languages).toEqual([]);
        expect(error).toMatchObject({ status: 500, message: 'Internal Server Error' });
    });

    it('answers an error instead of throwing when the token lookup fails', async () => {
        const failure = new Error('cookies unavailable');
        mockedGetCurrentUserToken.mockRejectedValueOnce(failure);

        const { languages, error } = await fetchLanguages();

        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
        expect(languages).toEqual([]);
        expect(error).toBe(failure);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ err: failure }),
            expect.any(String)
        );
    });
});
