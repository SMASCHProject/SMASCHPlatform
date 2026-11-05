jest.mock('../../../../src/features/building-blocks/mutateBlock', () => ({
    mutateBlock: jest.fn().mockResolvedValue({})
}));

const controller = require('../../../../src/api/building-block/controllers/building-block');
const { mutateBlock } = require('../../../../src/features/building-blocks/mutateBlock');

/*
 * Group accounts share one login per pupil group. Teachers moderate; groups only remove their own.
 */

const TEACHER = { id: 1, accountType: 'teacher' };
const GROUP = { id: 5, accountType: 'pupils_group' };

const makeCtx = (user, { body = {}, query = {} } = {}) => ({
    state: { user },
    request: { body, query },
    send: jest.fn(),
    throw: jest.fn((status, message) => {
        throw new Error(`${status}: ${message}`);
    })
});

/** The new entry the controller handed to the append op. */
const appended = () => mutateBlock.mock.calls[0][0].op.apply([], null)[0];

/** The `authorize` check the controller handed to mutateBlock. */
const authorizeOf = () => mutateBlock.mock.calls[0][0].authorize;

const IDS = { tabId: 'tab-1', bbId: '1', containerId: '2', sectionId: '3' };

afterEach(() => {
    jest.clearAllMocks();
});

describe('building-block controller: approval of new entries', () => {
    it('stores a post of a group account unapproved, whatever the body says', async () => {
        await controller.postPost(
            makeCtx(GROUP, { body: { ...IDS, post: { postTitle: 'x', isApproved: true } } })
        );

        expect(appended().isApproved).toBe(false);
    });

    it('stores a post-it of a group account unapproved, whatever the body says', async () => {
        await controller.postPostit(
            makeCtx(GROUP, { body: { ...IDS, postit: 'image.png', isApproved: true } })
        );

        expect(appended().isApproved).toBe(false);
    });

    it('keeps the approval a teacher sends', async () => {
        await controller.postPostit(
            makeCtx(TEACHER, { body: { ...IDS, postit: 'image.png', isApproved: true } })
        );

        expect(appended().isApproved).toBe(true);
    });
});

describe('building-block controller: removing posts and post-its', () => {
    const cases = [
        ['deletePost', { postId: '4' }],
        ['deletePostit', { postItId: '4' }]
    ];

    it.each(cases)('%s lets a group account remove its own entry only', async (action, id) => {
        await controller[action](makeCtx(GROUP, { query: { ...IDS, ...id } }));

        const authorize = authorizeOf();
        expect(authorize({ author: { id: GROUP.id } })).toBe(true);
        expect(authorize({ author: { id: TEACHER.id } })).toBe(false);
        expect(authorize({ author: null })).toBe(false);
    });

    it.each(cases)('%s lets a teacher remove any entry', async (action, id) => {
        await controller[action](makeCtx(TEACHER, { query: { ...IDS, ...id } }));

        const authorize = authorizeOf();
        expect(authorize({ author: { id: GROUP.id } })).toBe(true);
        expect(authorize({ author: null })).toBe(true);
    });
});
