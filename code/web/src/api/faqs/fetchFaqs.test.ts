import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import { mockLogger, rFaq } from '../../tests';
import { fetchFromCMS } from '../fetchFromCMS';
import { fetchFaqs } from './fetchFaqs';

/*
The FAQ list of the service page. That page throws when `error` is set (an empty list would claim
there are no FAQs), so a CMS failure has to arrive as `error`, not as a silent empty list.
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

describe('fetchFaqs', () => {
    it('maps the FAQs on success', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [rFaq(), rFaq({ id: 2, documentId: 'faq-2' })]
        });

        const { faqs, error } = await fetchFaqs();

        expect(faqs.map(({ documentId }) => documentId)).toEqual(['faq-1', 'faq-2']);
        expect(error).toBeUndefined();
    });

    it('asks the FAQ endpoint with the query options and the user token', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [] });

        await fetchFaqs({ locale: 'en' });

        expect(mockedFetchFromCMS).toHaveBeenCalledWith(
            expect.objectContaining({
                endpoint: Endpoint.FAQS,
                queryOptions: { locale: 'en' },
                jwt: 'a-token'
            })
        );
    });

    it('answers an empty list and passes the error on when the CMS fails', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { faqs, error } = await fetchFaqs();

        expect(faqs).toEqual([]);
        expect(error).toMatchObject({ status: 500, message: 'Internal Server Error' });
    });

    it('answers an error instead of throwing when the token lookup fails', async () => {
        const failure = new Error('cookies unavailable');
        mockedGetCurrentUserToken.mockRejectedValueOnce(failure);

        const { faqs, error } = await fetchFaqs();

        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
        expect(faqs).toEqual([]);
        expect(error).toBe(failure);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ err: failure }),
            expect.any(String)
        );
    });
});
