import { putToCMS } from '../../putToCMS';
import { approvePostIt } from './approvePostit';

/*
The locale decides which tab the CMS reads: `approvePostit` in the CMS hands the whole request
body to `approvePostItFromBoard`. Strapi gives localized components ids of their own, so without
the locale the approval looks the ids up in the default locale and misses them -- approving a
post-it from en or pl quietly did nothing. The payload type carried no locale at all, so the
caller never sent one; the same mistake was fixed in deletePostit before.
*/

jest.mock('../../putToCMS', () => ({
    putToCMS: jest.fn()
}));

jest.mock('../../../auth/authSession', () => ({
    getCurrentUserToken: () => Promise.resolve('a-token')
}));

jest.mock('../../../types/BuildingBlock/mapping/mapBBPostItBoard', () => ({
    mapPostItSection: (section: unknown) => section
}));

const mockedPutToCMS = putToCMS as jest.MockedFunction<typeof putToCMS>;

const payload = {
    locale: 'en' as const,
    tabId: 'tab-1',
    bbId: 10,
    containerId: 100,
    sectionId: 1000,
    postItId: 10000
};

beforeEach(() => {
    mockedPutToCMS.mockResolvedValue({ data: { id: 1000 } as never });
});

describe('approvePostIt', () => {
    it('sends the locale to the CMS', async () => {
        await approvePostIt(payload);

        const body = JSON.parse(mockedPutToCMS.mock.calls[0][0].body as string);
        expect(body.locale).toBe('en');
    });

    it('sends every id the endpoint addresses', async () => {
        await approvePostIt(payload);

        expect(JSON.parse(mockedPutToCMS.mock.calls[0][0].body as string)).toEqual({
            locale: 'en',
            tabId: 'tab-1',
            bbId: 10,
            containerId: 100,
            sectionId: 1000,
            postItId: 10000
        });
    });

    it('reports a failure from the CMS instead of claiming success', async () => {
        mockedPutToCMS.mockResolvedValueOnce({
            error: { name: 'RequestFailedError', status: 404, message: 'Block not found' }
        } as never);

        await expect(approvePostIt(payload)).resolves.toEqual({
            postItSection: null,
            error: 'Block not found'
        });
    });
});
