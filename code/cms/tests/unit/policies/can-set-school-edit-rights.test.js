const canSetSchoolEditRights = require('../../../src/policies/can-set-school-edit-rights');

const SCHOOL_A = { id: 10, documentId: 'school-a' };
const SCHOOL_B = { id: 20, documentId: 'school-b' };

/** Rows as the policy loads them, keyed by id. */
const USERS = {
    1: { id: 1, accountType: 'teacher', schoolEditRights: 'admin', school: SCHOOL_A },
    2: { id: 2, accountType: 'teacher', schoolEditRights: 'member', school: SCHOOL_A },
    3: { id: 3, accountType: 'teacher', schoolEditRights: 'admin', school: SCHOOL_A },
    4: { id: 4, accountType: 'teacher', schoolEditRights: 'member', school: SCHOOL_B },
    5: { id: 5, accountType: 'pupils_group', schoolEditRights: 'member', school: SCHOOL_A },
    6: { id: 6, accountType: 'teacher', schoolEditRights: 'member', school: null }
};

const mockStrapi = ({ remainingAdmins = 1 } = {}) => {
    const findOne = jest.fn(({ where }) => Promise.resolve(USERS[String(where.id)] ?? null));
    const count = jest.fn().mockResolvedValue(remainingAdmins);
    const strapi = {
        db: { query: () => ({ findOne, count }) },
        log: { warn: jest.fn() }
    };
    // findUserSchool reads the global instance.
    global.strapi = strapi;
    return { strapi, count };
};

const makeCtx = ({ callerId = 1, targetId = '2', schoolEditRights = 'editor', noUser } = {}) => ({
    state: { user: noUser ? undefined : { id: callerId, ...USERS[callerId] } },
    params: { id: targetId },
    request: { body: { schoolEditRights } }
});

const run = (ctx, options) => {
    const { strapi, count } = mockStrapi(options);
    return canSetSchoolEditRights(ctx, {}, { strapi }).then((result) => ({ result, count }));
};

describe('can-set-school-edit-rights policy', () => {
    afterEach(() => {
        delete global.strapi;
    });

    it('allows a school admin to change the rights of a teacher of the same school', async () => {
        const { result } = await run(makeCtx());

        expect(result).toBe(true);
    });

    it('denies an API token', async () => {
        const { result } = await run(makeCtx({ noUser: true }));

        expect(result).toBe(false);
    });

    it('denies a request without a target id', async () => {
        const { result } = await run(makeCtx({ targetId: null }));

        expect(result).toBe(false);
    });

    it.each(['member', 'editor'])('denies a caller who is only %s', async (rights) => {
        const ctx = makeCtx({ callerId: 2, targetId: '3' });
        ctx.state.user.schoolEditRights = rights;

        const { result } = await run(ctx);

        expect(result).toBe(false);
    });

    it('denies a target of another school', async () => {
        const { result } = await run(makeCtx({ targetId: '4' }));

        expect(result).toBe(false);
    });

    it('denies a target without a school', async () => {
        const { result } = await run(makeCtx({ targetId: '6' }));

        expect(result).toBe(false);
    });

    it('denies an unknown target', async () => {
        const { result } = await run(makeCtx({ targetId: '999' }));

        expect(result).toBe(false);
    });

    // Group accounts carry no rights to manage; `admin` there would mean nothing in the frontend
    // and everything in `can-edit-school`.
    it('denies a group account as target', async () => {
        const { result } = await run(makeCtx({ targetId: '5', schoolEditRights: 'admin' }));

        expect(result).toBe(false);
    });

    it('denies demoting the last admin, the caller included', async () => {
        const { result } = await run(makeCtx({ targetId: '1', schoolEditRights: 'member' }), {
            remainingAdmins: 0
        });

        expect(result).toBe(false);
    });

    // MemberSection offers self-demotion; it only has to leave another admin behind.
    it('allows self-demotion while another admin remains', async () => {
        const { result } = await run(makeCtx({ targetId: '1', schoolEditRights: 'editor' }), {
            remainingAdmins: 1
        });

        expect(result).toBe(true);
    });

    it('allows demoting another admin while another one remains', async () => {
        const { result } = await run(makeCtx({ targetId: '3', schoolEditRights: 'member' }));

        expect(result).toBe(true);
    });

    // A blocked or unconfirmed admin cannot log in, so they must not count as the one who remains;
    // leaving the target out keeps a blocked admin demotable.
    it('counts only the other admins of the school who can log in', async () => {
        const { count } = await run(makeCtx({ targetId: '3', schoolEditRights: 'member' }));

        expect(count).toHaveBeenCalledWith({
            where: {
                id: { $ne: 3 },
                school: { id: SCHOOL_A.id },
                schoolEditRights: 'admin',
                confirmed: true,
                $or: [{ blocked: false }, { blocked: { $null: true } }]
            }
        });
    });

    it('does not count admins when nobody is demoted', async () => {
        const { result, count } = await run(makeCtx({ targetId: '2', schoolEditRights: 'admin' }));

        expect(result).toBe(true);
        expect(count).not.toHaveBeenCalled();
    });
});
