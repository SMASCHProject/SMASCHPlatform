import { BuildingBlockType } from '../../types/BuildingBlock';
import { RTab } from '../../types/Tab';
import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import { mockLogger, rTab } from '../../tests';
import { fetchFromCMS } from '../fetchFromCMS';
import { fetchTabs } from './fetchTabs';

/*
Tabs are the content of the page that fetches them, and both callers throw on `error`. So a tab that
cannot be mapped must surface as an error, never as a silently shorter list. A broken building block
inside a tab is the opposite case: it is dropped by the mapper and must not fail the tab.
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

const rTextBlock = (id: number) => ({
    id,
    __component: BuildingBlockType.Text,
    blockTitle: `Text ${id}`,
    blockDescription: null,
    showQrCode: false
});

// A timeline without points is a known unusable block: the mapper logs it and returns undefined.
const rEmptyTimeline = (id: number) => ({
    id,
    __component: BuildingBlockType.Timeline,
    blockTitle: null,
    blockDescription: null,
    showQrCode: false,
    timelinePoint: []
});

// A post whose media entry has no url: `mapPostMedia` throws on it.
const rPostBoardWithBrokenMedia = (id: number) => ({
    id,
    __component: BuildingBlockType.PostBoard,
    blockTitle: null,
    blockDescription: null,
    isTogether: false,
    showQrCode: false,
    postContainer: [
        {
            id: 1,
            postSections: [{ id: 1, posts: [{ id: 1, media: [{ url: null }], author: null }] }]
        }
    ]
});

const withContent = (content: unknown[]) =>
    rTab({ content: content as unknown as RTab['content'] });

beforeEach(() => {
    mockedGetCurrentUserToken.mockResolvedValue('a-token');
});

describe('fetchTabs', () => {
    it('maps the tabs on success', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [rTab(), rTab({ id: 2, documentId: 'tab-2', identifier: 'details' })]
        });

        const { tabs, error } = await fetchTabs();

        expect(tabs.map(({ documentId }) => documentId)).toEqual(['tab-1', 'tab-2']);
        expect(error).toBeUndefined();
    });

    it('answers an empty list and an error on a CMS failure', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { tabs, error } = await fetchTabs();

        expect(tabs).toEqual([]);
        expect(error).toMatchObject({ status: 500 });
    });

    it('answers an empty list and an error without a session and does not reach the CMS', async () => {
        mockedGetCurrentUserToken.mockResolvedValueOnce(undefined);

        const { tabs, error } = await fetchTabs();

        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
        expect(tabs).toEqual([]);
        expect(error).toBeDefined();
    });

    it('answers an error, not a partial list, when a tab cannot be mapped', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [
                rTab(),
                // The dynamic zone is an object instead of a list, so the mapper throws.
                rTab({ id: 2, documentId: 'tab-2', content: {} as unknown as RTab['content'] })
            ]
        });

        const { tabs, error } = await fetchTabs();

        expect(error).toBeDefined();
        expect(tabs).toEqual([]);
        // The id is necessary to follow up in production
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ tabId: 'tab-2' }),
            expect.any(String)
        );
    });

    it('keeps the tab and its good blocks when a sibling block is unusable', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [withContent([rTextBlock(1), rEmptyTimeline(2), rTextBlock(3)])]
        });

        const { tabs, error } = await fetchTabs();

        expect(error).toBeUndefined();
        expect(tabs).toHaveLength(1);
        expect(tabs[0].content?.map(({ id }) => id)).toEqual([1, 3]);
    });

    // A block that throws inside its mapper is just as broken as one that is incomplete.
    it('keeps the tab and its good blocks when a sibling block throws in its mapper', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [withContent([rTextBlock(1), rPostBoardWithBrokenMedia(2), rTextBlock(3)])]
        });

        const { tabs, error } = await fetchTabs();

        expect(error).toBeUndefined();
        expect(tabs[0].content?.map(({ id }) => id)).toEqual([1, 3]);
    });

    it('passes the caller options to the CMS and sends no populate', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [] });
        const options = {
            locale: 'en',
            filters: { identifier: { $eq: 'introduction' } }
        };

        await fetchTabs(options);

        expect(mockedFetchFromCMS).toHaveBeenCalledTimes(1);
        const config = mockedFetchFromCMS.mock.calls[0][0];
        expect(config).toMatchObject({
            endpoint: Endpoint.TABS,
            jwt: 'a-token',
            queryOptions: options
        });
        expect(config.queryOptions).not.toHaveProperty('populate');
    });
});
