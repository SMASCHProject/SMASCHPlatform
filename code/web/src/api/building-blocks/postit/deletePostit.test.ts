import { deleteFromCMS } from '../../deleteFromCMS';
import { deletePostItFromBoard } from './deletePostit';

/*
The locale decides which tab the CMS reads. Strapi gives localized components ids of their own, so
the ids in the query only match if the CMS looks at the same locale the user is on -- otherwise the
lookup answers 404. The locale was declared on the payload type and passed by the caller, but got
dropped when the query was assembled, which made deleting fail in every non-default language.
*/

jest.mock('../../deleteFromCMS', () => ({
    deleteFromCMS: jest.fn().mockResolvedValue({ success: true, error: undefined })
}));

jest.mock('../../../auth/authSession', () => ({
    requireCurrentUserToken: () => Promise.resolve('a-token')
}));

const mockedDeleteFromCMS = deleteFromCMS as jest.MockedFunction<typeof deleteFromCMS>;

const payload = {
    locale: 'en' as const,
    tabId: 'tab-1',
    bbId: 10,
    containerId: 100,
    sectionId: 1000,
    postItId: 10000
};

describe('deletePostItFromBoard', () => {
    it('passes the locale on to the CMS', async () => {
        await deletePostItFromBoard(payload);

        expect(mockedDeleteFromCMS).toHaveBeenCalledWith(
            expect.objectContaining({
                queryOptions: expect.objectContaining({ locale: 'en' })
            })
        );
    });

    it('sends every id the endpoint addresses, as strings', async () => {
        await deletePostItFromBoard(payload);

        expect(mockedDeleteFromCMS.mock.calls[0][0].queryOptions).toEqual({
            locale: 'en',
            tabId: 'tab-1',
            bbId: '10',
            containerId: '100',
            sectionId: '1000',
            postItId: '10000'
        });
    });

    it('reports a failure from the CMS instead of claiming success', async () => {
        mockedDeleteFromCMS.mockResolvedValueOnce({
            success: false,
            error: { name: 'RequestFailedError', status: 404, message: 'Block not found' }
        });

        await expect(deletePostItFromBoard(payload)).resolves.toEqual({
            success: false,
            error: 'Block not found'
        });
    });
});
