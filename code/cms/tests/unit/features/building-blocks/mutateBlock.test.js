const { mutateBlock } = require('../../../../src/features/building-blocks/mutateBlock');
const ops = require('../../../../src/features/building-blocks/ops');
const { UID } = require('../../../../src/features/building-blocks/registry');
const { makeFakeTabStore } = require('../../../support/fakeTabStore');

const BOARD = UID.POST_BOARD;

const board = (ids) => ({
    id: ids.block,
    __component: BOARD,
    postContainer: [
        {
            id: ids.container,
            settings: { id: ids.container + 1, isAdminConfirm: false },
            postSections: [
                {
                    id: ids.section,
                    sectionTitle: 'S1',
                    posts: [{ id: ids.post, isApproved: false, comments: [] }]
                }
            ]
        }
    ]
});

/** de and en hold the board at different positions, pl does not have it at all. */
const tabFixture = () => ({
    documentId: 'tab-1',
    locale: 'de',
    content: [
        { id: 1, __component: UID.MARKDOWN },
        board({ block: 10, container: 100, section: 1000, post: 10000 })
    ],
    localizations: [
        {
            locale: 'en',
            content: [
                { id: 2, __component: UID.MARKDOWN },
                { id: 3, __component: UID.MARKDOWN },
                board({ block: 20, container: 200, section: 2000, post: 20000 })
            ]
        },
        { locale: 'pl', content: [{ id: 4, __component: UID.MARKDOWN }] }
    ]
});

const IDS = { bbId: 10, containerId: 100, sectionId: 1000 };

beforeEach(() => {
    global.strapi = { log: { warn: jest.fn(), error: jest.fn(), info: jest.fn() } };
});

afterEach(() => {
    jest.clearAllMocks();
    delete global.strapi;
});

describe('mutateBlock', () => {
    it('writes the main locale and every locale that has the block', async () => {
        const store = makeFakeTabStore(tabFixture());

        await mutateBlock({
            tabId: 'tab-1',
            block: 'bb-post-board',
            into: 'posts',
            ids: IDS,
            op: ops.append({ isApproved: true }),
            store
        });

        expect(store.writes.map((write) => write.locale)).toEqual(['de', 'en']);
    });

    it("hits each locale's own block, not the same position", async () => {
        const store = makeFakeTabStore(tabFixture());

        await mutateBlock({
            tabId: 'tab-1',
            block: 'bb-post-board',
            into: 'posts',
            ids: IDS,
            op: ops.append({ isApproved: true }),
            store
        });

        const de = store.state.content[1];
        const en = store.state.localizations[0].content[2];

        expect(de.postContainer[0].postSections[0].posts).toHaveLength(2);
        expect(en.postContainer[0].postSections[0].posts).toHaveLength(2);
        // The markdown blocks in front of it stay what they were.
        expect(store.state.localizations[0].content[0].__component).toBe(UID.MARKDOWN);
        expect(store.state.localizations[0].content[1].__component).toBe(UID.MARKDOWN);
    });

    it('leaves a locale without this block untouched and reports it', async () => {
        const store = makeFakeTabStore(tabFixture());

        await mutateBlock({
            tabId: 'tab-1',
            block: 'bb-post-board',
            into: 'posts',
            ids: IDS,
            op: ops.append({ isApproved: true }),
            store
        });

        expect(store.state.localizations[1].content).toEqual([
            { id: 4, __component: UID.MARKDOWN }
        ]);
        expect(global.strapi.log.warn).toHaveBeenCalledWith(
            expect.stringContaining('pl (BLOCK_MISSING)')
        );
    });

    it('returns the owner of the field — the section for posts', async () => {
        const store = makeFakeTabStore(tabFixture());

        const result = await mutateBlock({
            tabId: 'tab-1',
            block: 'bb-post-board',
            into: 'posts',
            ids: IDS,
            op: ops.append({ isApproved: true }),
            store
        });

        expect(result).toMatchObject({ id: 1000, sectionTitle: 'S1' });
        expect(result.posts).toHaveLength(2);
    });

    it('returns the post for comments', async () => {
        const store = makeFakeTabStore(tabFixture());

        const result = await mutateBlock({
            tabId: 'tab-1',
            block: 'bb-post-board',
            into: 'comments',
            ids: { ...IDS, postId: 10000 },
            op: ops.append({ answerText: { text: 'hi' } }),
            store
        });

        expect(result.id).toBe(10000);
        expect(result.comments).toHaveLength(1);
    });

    it('returns the container for settings, which the handler takes the field from', async () => {
        const store = makeFakeTabStore(tabFixture());

        const result = await mutateBlock({
            tabId: 'tab-1',
            block: 'bb-post-board',
            into: 'settings',
            ids: { bbId: 10, containerId: 100 },
            op: ops.set({ isAdminConfirm: true }),
            store
        });

        expect(result.id).toBe(100);
        expect(result.settings).toEqual({ isAdminConfirm: true });
    });

    it('treats ids from a query like those from a body', async () => {
        const store = makeFakeTabStore(tabFixture());

        const result = await mutateBlock({
            tabId: 'tab-1',
            block: 'bb-post-board',
            into: 'posts',
            ids: { bbId: '10', containerId: '100', sectionId: '1000', postId: '10000' },
            op: ops.remove(),
            store
        });

        expect(result.posts).toEqual([]);
    });

    // Previously a Promise.all with .catch(console.error) — the request answered 200 and the
    // locales drifted apart from then on, which is what the correlation builds upon.
    it('does not swallow a failed localization write', async () => {
        const store = makeFakeTabStore(tabFixture(), { failOn: 'en' });

        await expect(
            mutateBlock({
                tabId: 'tab-1',
                block: 'bb-post-board',
                into: 'posts',
                ids: IDS,
                op: ops.append({ isApproved: true }),
                store
            })
        ).rejects.toMatchObject({
            code: 'LOCALIZED_WRITE_FAILED',
            details: { locale: 'en', written: ['de'] }
        });
    });

    it('writes nothing when the tab is missing', async () => {
        const store = makeFakeTabStore(tabFixture());
        store.read = () => Promise.resolve(null);

        await expect(
            mutateBlock({
                tabId: 'weg',
                block: 'bb-post-board',
                into: 'posts',
                ids: IDS,
                op: ops.append({}),
                store
            })
        ).rejects.toMatchObject({ code: 'TAB_NOT_FOUND' });
        expect(store.writes).toEqual([]);
    });

    it('writes nothing when an id is missing', async () => {
        const store = makeFakeTabStore(tabFixture());

        await expect(
            mutateBlock({
                tabId: 'tab-1',
                block: 'bb-post-board',
                into: 'posts',
                ids: { bbId: 10 },
                op: ops.append({}),
                store
            })
        ).rejects.toMatchObject({ code: 'IDS_INCOMPLETE' });
        expect(store.writes).toEqual([]);
    });

    it('writes nothing when the block cannot be found', async () => {
        const store = makeFakeTabStore(tabFixture());

        await expect(
            mutateBlock({
                tabId: 'tab-1',
                block: 'bb-post-board',
                into: 'posts',
                ids: { ...IDS, bbId: 999 },
                op: ops.append({}),
                store
            })
        ).rejects.toMatchObject({ code: 'NODE_NOT_FOUND' });
        expect(store.writes).toEqual([]);
    });

    it('hands authorize the addressed item of the main locale', async () => {
        const store = makeFakeTabStore(tabFixture());
        const authorize = jest.fn(() => true);

        await mutateBlock({
            tabId: 'tab-1',
            block: 'bb-post-board',
            into: 'posts',
            ids: { ...IDS, postId: 10000 },
            op: ops.remove(),
            authorize,
            store
        });

        expect(authorize).toHaveBeenCalledWith(expect.objectContaining({ id: 10000 }));
        expect(store.writes).toHaveLength(2);
    });

    it('writes nothing when authorize refuses', async () => {
        const store = makeFakeTabStore(tabFixture());

        await expect(
            mutateBlock({
                tabId: 'tab-1',
                block: 'bb-post-board',
                into: 'posts',
                ids: { ...IDS, postId: 10000 },
                op: ops.remove(),
                authorize: () => false,
                store
            })
        ).rejects.toMatchObject({ code: 'FORBIDDEN' });
        expect(store.writes).toEqual([]);
    });

    it('brackets the writes through runAtomically', async () => {
        const store = makeFakeTabStore(tabFixture());
        const runAtomically = jest.fn(store.runAtomically);

        await mutateBlock({
            tabId: 'tab-1',
            block: 'bb-post-board',
            into: 'posts',
            ids: IDS,
            op: ops.append({ isApproved: true }),
            store: { ...store, runAtomically }
        });

        expect(runAtomically).toHaveBeenCalledTimes(1);
    });
});
