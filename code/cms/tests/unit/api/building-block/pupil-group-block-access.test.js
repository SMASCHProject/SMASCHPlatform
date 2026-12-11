const canEditBlockContent = require('../../../../src/api/building-block/policies/can-edit-block-content');
const canModerateBlockContent = require('../../../../src/api/building-block/policies/can-moderate-block-content');

/*
What group accounts may do on the building-block routes. The frontend gives them the
`PupilsGroup` POV: they write content, but approving, container settings, meetings and the 360
video are Admin/Member controls, and teachers-only tabs are hidden from them.
*/

const OWNER = 10;
const TEACHER_MEMBER = 20;
const PUPIL_GROUP = 30;

const protopractice = () => ({
    documentId: 'pp-1',
    isFinished: false,
    base: {
        owners: [{ id: OWNER }],
        members: [{ id: TEACHER_MEMBER }, { id: PUPIL_GROUP }]
    }
});

const ACCOUNT_TYPES = {
    [OWNER]: 'teacher',
    [TEACHER_MEMBER]: 'teacher',
    [PUPIL_GROUP]: 'pupils_group'
};

/**
 * `findMany` resolves the tab's protopractice, `findOne` answers the teachers-only lookup: a row
 * when the tab or a parent of it is flagged.
 */
const mockStrapi = ({ teachersOnly = false } = {}) => {
    const findMany = jest.fn(() => Promise.resolve([protopractice()]));
    const findOne = jest.fn(() => Promise.resolve(teachersOnly ? { id: 1 } : null));
    global.strapi = {
        documents: jest.fn(() => ({ findMany })),
        db: { query: jest.fn(() => ({ findOne })) },
        log: { warn: jest.fn(), error: jest.fn() }
    };
    return { findMany, findOne };
};

const makeCtx = (userId) => ({
    state: { user: { id: userId, accountType: ACCOUNT_TYPES[userId] } },
    request: { body: { tabId: 'tab-1' }, query: {} }
});

const edit = (ctx) => canEditBlockContent(ctx, {}, { strapi: global.strapi });
const moderate = (ctx) => canModerateBlockContent(ctx, {}, { strapi: global.strapi });

afterEach(() => {
    jest.clearAllMocks();
    delete global.strapi;
});

describe('can-moderate-block-content', () => {
    it.each([
        ['an owner', OWNER],
        ['a teacher member', TEACHER_MEMBER]
    ])('allows %s', async (_, userId) => {
        mockStrapi();

        await expect(moderate(makeCtx(userId))).resolves.toBe(true);
    });

    // Container settings hold the isEditableSchool*/isVisibleSchool* flags of the group itself.
    it('denies a group account before any lookup', async () => {
        const { findMany } = mockStrapi();

        await expect(moderate(makeCtx(PUPIL_GROUP))).resolves.toBe(false);
        expect(findMany).not.toHaveBeenCalled();
        expect(global.strapi.log.warn).toHaveBeenCalledWith(
            expect.stringContaining('is a group account')
        );
    });
});

describe('teachers-only tabs', () => {
    it('denies a group account content writes into a teachers-only tab', async () => {
        const { findOne } = mockStrapi({ teachersOnly: true });

        await expect(edit(makeCtx(PUPIL_GROUP))).resolves.toBe(false);
        expect(findOne).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {
                    isTeachersOnly: true,
                    $or: [{ documentId: 'tab-1' }, { subtabs: { documentId: 'tab-1' } }]
                }
            })
        );
    });

    it('allows a group account content writes into any other tab', async () => {
        mockStrapi({ teachersOnly: false });

        await expect(edit(makeCtx(PUPIL_GROUP))).resolves.toBe(true);
    });

    // Teachers see teachers-only tabs; the lookup is not even made for them.
    it('does not look at the flag for teachers', async () => {
        const { findOne } = mockStrapi({ teachersOnly: true });

        await expect(edit(makeCtx(TEACHER_MEMBER))).resolves.toBe(true);
        await expect(moderate(makeCtx(OWNER))).resolves.toBe(true);
        expect(findOne).not.toHaveBeenCalled();
    });
});
