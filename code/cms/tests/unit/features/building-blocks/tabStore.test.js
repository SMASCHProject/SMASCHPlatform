const { documentsStore } = require('../../../../src/features/building-blocks/tabStore');
const { getModel } = require('../../../support/realModels');

const TAB_UID = 'api::tab.tab';

const postBoard = (author) => [
    {
        __component: 'building-block.bb-post-board',
        id: 2,
        postContainer: [{ id: 3, postSections: [{ id: 4, posts: [{ id: 5, author }] }] }]
    }
];

const authorOf = (entry) => entry.content[0].postContainer[0].postSections[0].posts[0].author;

const mockStrapi = ({ callerId } = {}) => {
    const written = {
        documentId: 'tab-1',
        content: postBoard({ id: 7, email: 'author@example.org', password: 'hash' })
    };
    const sanitized = {
        documentId: 'tab-1',
        content: postBoard({ id: 7, email: 'author@example.org', allowedToContact: 'nobody' })
    };

    const findOne = jest.fn().mockResolvedValue(written);
    const update = jest.fn().mockResolvedValue(written);
    const output = jest.fn().mockResolvedValue(sanitized);
    const userQuery = {
        findOne: jest.fn(({ where }) => Promise.resolve({ id: where.id, school: null })),
        findMany: jest.fn().mockResolvedValue([])
    };

    global.strapi = {
        documents: jest.fn().mockReturnValue({ findOne, update }),
        contentAPI: { sanitize: { output } },
        getModel: jest.fn(getModel),
        db: { query: jest.fn().mockReturnValue(userQuery) },
        requestContext: {
            get: () => (callerId ? { state: { user: { id: callerId } } } : undefined)
        }
    };

    return { written, sanitized, update, output };
};

describe('documentsStore', () => {
    afterEach(() => {
        delete global.strapi;
        jest.clearAllMocks();
    });

    // The populated write is what `mutateBlock` descends into for the response.
    it('write with populate returns the sanitized entry', async () => {
        const { written, output } = mockStrapi();

        const result = await documentsStore.write({
            tabId: 'tab-1',
            locale: 'de',
            content: [],
            populate: ['content']
        });

        expect(result.documentId).toBe('tab-1');
        expect(output).toHaveBeenCalledWith(written, getModel(TAB_UID), { auth: undefined });
    });

    // Every building-block response is read from here; the authors used to carry their email.
    it('reduces foreign authors in the write result to what the caller may see', async () => {
        mockStrapi({ callerId: 1 });

        const result = await documentsStore.write({
            tabId: 'tab-1',
            locale: 'de',
            content: [],
            populate: ['content']
        });

        expect(authorOf(result)).toEqual({ id: 7, canContact: false });
    });

    it('keeps the caller’s own author row', async () => {
        const { sanitized } = mockStrapi({ callerId: 7 });

        const result = await documentsStore.write({
            tabId: 'tab-1',
            locale: 'de',
            content: [],
            populate: ['content']
        });

        expect(authorOf(result)).toEqual(authorOf(sanitized));
    });

    // The localization writes: their result is discarded, sanitizing would be wasted work.
    it('write without populate returns the Document Service result untouched', async () => {
        const { written, output } = mockStrapi();

        const result = await documentsStore.write({ tabId: 'tab-1', locale: 'en', content: [] });

        expect(result).toBe(written);
        expect(output).not.toHaveBeenCalled();
    });

    // The read is written back as `content` and never leaves the server — stripping it would
    // drop data on the next write.
    it('read never sanitizes', async () => {
        const { written, output } = mockStrapi();

        const result = await documentsStore.read({ tabId: 'tab-1', locale: 'de' });

        expect(result).toBe(written);
        expect(output).not.toHaveBeenCalled();
    });
});
