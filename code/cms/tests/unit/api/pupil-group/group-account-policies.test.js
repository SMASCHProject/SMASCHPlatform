const canCreateGroupAccounts = require('../../../../src/api/pupil-group/policies/can-create-group-accounts');
const canManageGroupAccount = require('../../../../src/api/pupil-group/policies/can-manage-group-account');

const OWNER_ID = 1;
const OTHER_TEACHER_ID = 2;
const GROUP_ACCOUNT_ID = 50;
const TEACHER_ACCOUNT_ID = 51;
const SCHOOL_ID = 7;
const TANDEM_SCHOOL_ID = 8;
const FOREIGN_SCHOOL_ID = 9;

// Explicit marker: passing `undefined` would fall back to the default parameter and silently
// test the wrong thing.
const OMITTED = Symbol('omitted');

const pp = (ownerIds, schoolIds = [SCHOOL_ID, TANDEM_SCHOOL_ID]) => ({
    documentId: 'pp-1',
    base: {
        owners: ownerIds.map((id) => ({ id })),
        schools: schoolIds.map((id) => ({ id, documentId: `school-${id}` }))
    }
});

/**
 * users: map of numeric id -> { accountType }
 * protopractices: what the reverse lookup (findMany) resolves to
 */
const mockStrapi = ({ users = {}, protopractices = [], protopractice = null } = {}) => {
    const userFindOne = jest.fn(({ where }) => Promise.resolve(users[String(where.id)] ?? null));
    const findMany = jest.fn().mockResolvedValue(protopractices);
    const docFindOne = jest.fn().mockResolvedValue(protopractice);

    const strapi = {
        db: { query: jest.fn().mockReturnValue({ findOne: userFindOne }) },
        documents: jest.fn().mockReturnValue({ findMany, findOne: docFindOne }),
        log: { warn: jest.fn() }
    };
    global.strapi = strapi;
    return { strapi, userFindOne, findMany, docFindOne };
};

const groupAccount = {
    id: GROUP_ACCOUNT_ID,
    accountType: 'pupils_group',
    school: { id: SCHOOL_ID, documentId: `school-${SCHOOL_ID}` }
};
const teacherAccount = { id: TEACHER_ACCOUNT_ID, accountType: 'teacher' };

const manageCtx = ({ userId = OWNER_ID, targetId = GROUP_ACCOUNT_ID } = {}) => ({
    state: { user: { id: userId, accountType: 'teacher' } },
    params: targetId === OMITTED ? {} : { id: targetId }
});

describe('can-manage-group-account policy', () => {
    afterEach(() => {
        delete global.strapi;
    });

    it('allows the owner of the protopractice the group account belongs to', async () => {
        const { strapi } = mockStrapi({
            users: { [GROUP_ACCOUNT_ID]: groupAccount },
            protopractices: [pp([OWNER_ID])]
        });

        await expect(canManageGroupAccount(manageCtx(), {}, { strapi })).resolves.toBe(true);
    });

    // The core of the finding: without this the route rewrote any user's password by id.
    it('denies targeting a teacher account and never looks up protopractices', async () => {
        const { strapi, findMany } = mockStrapi({
            users: { [TEACHER_ACCOUNT_ID]: teacherAccount },
            protopractices: [pp([OWNER_ID])]
        });
        const ctx = manageCtx({ targetId: TEACHER_ACCOUNT_ID });

        await expect(canManageGroupAccount(ctx, {}, { strapi })).resolves.toBe(false);
        expect(findMany).not.toHaveBeenCalled();
    });

    it('denies a teacher who owns no protopractice containing the account', async () => {
        const { strapi } = mockStrapi({
            users: { [GROUP_ACCOUNT_ID]: groupAccount },
            protopractices: [pp([OWNER_ID])]
        });
        const ctx = manageCtx({ userId: OTHER_TEACHER_ID });

        await expect(canManageGroupAccount(ctx, {}, { strapi })).resolves.toBe(false);
    });

    // A group account that belongs to no protopractice must be fail-closed.
    it('denies when the reverse lookup finds nothing', async () => {
        const { strapi } = mockStrapi({
            users: { [GROUP_ACCOUNT_ID]: groupAccount },
            protopractices: []
        });

        await expect(canManageGroupAccount(manageCtx(), {}, { strapi })).resolves.toBe(false);
    });

    it('denies an unknown target user', async () => {
        const { strapi } = mockStrapi({ users: {}, protopractices: [pp([OWNER_ID])] });

        await expect(canManageGroupAccount(manageCtx(), {}, { strapi })).resolves.toBe(false);
    });

    it('denies without a target id and does not query', async () => {
        const { strapi, userFindOne } = mockStrapi({
            users: { [GROUP_ACCOUNT_ID]: groupAccount }
        });
        const ctx = manageCtx({ targetId: OMITTED });

        await expect(canManageGroupAccount(ctx, {}, { strapi })).resolves.toBe(false);
        expect(userFindOne).not.toHaveBeenCalled();
    });

    // Owning any one of several protopractices the account belongs to is enough.
    it('allows when the caller owns one of multiple matching protopractices', async () => {
        const { strapi } = mockStrapi({
            users: { [GROUP_ACCOUNT_ID]: groupAccount },
            protopractices: [pp([OTHER_TEACHER_ID]), pp([OWNER_ID])]
        });

        await expect(canManageGroupAccount(manageCtx(), {}, { strapi })).resolves.toBe(true);
    });

    // The tandem half of EditGroupAccountsModal: school 2's accounts are managed by school 1's
    // owner, so the rule is "a school of the protopractice", not "the caller's school".
    it('allows a target belonging to the tandem school of the protopractice', async () => {
        const { strapi } = mockStrapi({
            users: {
                [GROUP_ACCOUNT_ID]: {
                    ...groupAccount,
                    school: { id: TANDEM_SCHOOL_ID, documentId: `school-${TANDEM_SCHOOL_ID}` }
                }
            },
            protopractices: [pp([OWNER_ID])]
        });

        await expect(canManageGroupAccount(manageCtx(), {}, { strapi })).resolves.toBe(true);
    });

    // The planting chain: a group account of a school that does not take part was reachable
    // just by listing it in `base.members` of a protopractice of one's own.
    it('denies a target whose school does not take part in the protopractice', async () => {
        const { strapi } = mockStrapi({
            users: {
                [GROUP_ACCOUNT_ID]: {
                    ...groupAccount,
                    school: { id: FOREIGN_SCHOOL_ID, documentId: `school-${FOREIGN_SCHOOL_ID}` }
                }
            },
            protopractices: [pp([OWNER_ID])]
        });

        await expect(canManageGroupAccount(manageCtx(), {}, { strapi })).resolves.toBe(false);
    });

    it('denies a target without a school', async () => {
        const { strapi } = mockStrapi({
            users: { [GROUP_ACCOUNT_ID]: { id: GROUP_ACCOUNT_ID, accountType: 'pupils_group' } },
            protopractices: [pp([OWNER_ID])]
        });

        await expect(canManageGroupAccount(manageCtx(), {}, { strapi })).resolves.toBe(false);
    });
});

const createCtx = ({
    userId = OWNER_ID,
    protopracticeId = 'pp-1',
    groupAccounts = [{ groupname: 'Klasse 2', school: { set: [String(SCHOOL_ID)] } }]
} = {}) => ({
    state: { user: { id: userId, accountType: 'teacher' } },
    request: { body: protopracticeId === OMITTED ? {} : { protopracticeId, groupAccounts } }
});

describe('can-create-group-accounts policy', () => {
    afterEach(() => {
        delete global.strapi;
    });

    it('allows an owner of the target protopractice', async () => {
        const { strapi } = mockStrapi({ protopractice: pp([OWNER_ID]) });

        await expect(canCreateGroupAccounts(createCtx(), {}, { strapi })).resolves.toBe(true);
    });

    it('denies a teacher who does not own the protopractice', async () => {
        const { strapi } = mockStrapi({ protopractice: pp([OWNER_ID]) });
        const ctx = createCtx({ userId: OTHER_TEACHER_ID });

        await expect(canCreateGroupAccounts(ctx, {}, { strapi })).resolves.toBe(false);
    });

    it('denies when the protopractice does not exist', async () => {
        const { strapi } = mockStrapi({ protopractice: null });

        await expect(canCreateGroupAccounts(createCtx(), {}, { strapi })).resolves.toBe(false);
    });

    it('denies a body without a protopracticeId and does not query', async () => {
        const { strapi, docFindOne } = mockStrapi({ protopractice: pp([OWNER_ID]) });
        const ctx = createCtx({ protopracticeId: OMITTED });

        await expect(canCreateGroupAccounts(ctx, {}, { strapi })).resolves.toBe(false);
        expect(docFindOne).not.toHaveBeenCalled();
    });

    it('denies an unauthenticated request', async () => {
        const { strapi } = mockStrapi({ protopractice: pp([OWNER_ID]) });
        const ctx = { state: {}, request: { body: { protopracticeId: 'pp-1' } } };

        await expect(canCreateGroupAccounts(ctx, {}, { strapi })).resolves.toBe(false);
    });

    // The modal manages both schools of the protopractice, so the tandem school is legitimate.
    it('allows creating an account for the tandem school of the protopractice', async () => {
        const { strapi } = mockStrapi({ protopractice: pp([OWNER_ID]) });
        const ctx = createCtx({
            groupAccounts: [{ groupname: 'Klasa 2', school: { set: [String(TANDEM_SCHOOL_ID)] } }]
        });

        await expect(canCreateGroupAccounts(ctx, {}, { strapi })).resolves.toBe(true);
    });

    // A free school would create members inside a school the caller has nothing to do with.
    it('denies creating an account for a school outside the protopractice', async () => {
        const { strapi } = mockStrapi({ protopractice: pp([OWNER_ID]) });
        const ctx = createCtx({
            groupAccounts: [{ groupname: 'Klasse 2', school: { set: [String(FOREIGN_SCHOOL_ID)] } }]
        });

        await expect(canCreateGroupAccounts(ctx, {}, { strapi })).resolves.toBe(false);
    });

    it('denies a group account without a school', async () => {
        const { strapi } = mockStrapi({ protopractice: pp([OWNER_ID]) });
        const ctx = createCtx({ groupAccounts: [{ groupname: 'Klasse 2' }] });

        await expect(canCreateGroupAccounts(ctx, {}, { strapi })).resolves.toBe(false);
    });
});
