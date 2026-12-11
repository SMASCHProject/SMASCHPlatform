const canCreate = require('../../../../src/api/protopractic/policies/can-create');

/*
`POST /api/protopractics` carried no policy at all while `create` is enabled for the
authenticated role, and the controller hands the body to `createProtopractice`, which writes
`base.owners`, `base.members` and `base.schools` verbatim. `base.members` is what
`can-manage-group-account` and `deleteGroupAccounts` authorise against, so a free create was the
planting step of a group-account takeover.

The payload here is the one the create modal builds (`mapCreateProtopracticeFormToBody`): flat,
not under `data`, with `{ set: [...] }` relations of numeric ids coerced to strings.
*/

const CALLER_ID = 1;
const COLLEAGUE_ID = 2;
const TANDEM_TEACHER_ID = 3;
const OWN_SCHOOL_ID = 7;
const TANDEM_SCHOOL_ID = 8;
const FOREIGN_SCHOOL_ID = 9;
const OWN_PUPIL_GROUP_ID = 50;
const FOREIGN_PUPIL_GROUP_ID = 51;

const SCHOOL_UID = 'api::school.school';

const school = (id) => ({ id, documentId: `school-${id}` });

const teacher = (id) => ({
    id,
    documentId: `user-${id}`,
    accountType: 'teacher',
    school: school(OWN_SCHOOL_ID)
});

const pupilGroup = (id, schoolId) => ({
    id,
    documentId: `user-${id}`,
    accountType: 'pupils_group',
    school: school(schoolId)
});

/** The teachers the default payload names as owners and members. */
const TEACHERS = [teacher(CALLER_ID), teacher(COLLEAGUE_ID), teacher(TANDEM_TEACHER_ID)];

/**
 * The policy asks for: the caller's school, that school's tandem schools, the users named in
 * `base.owners` and `base.members` (one lookup), and — per pupil group among the members — the
 * protopractices it already belongs to.
 */
const mockStrapi = ({
    callerSchool = school(OWN_SCHOOL_ID),
    tandemSchools = [school(TANDEM_SCHOOL_ID)],
    users = TEACHERS,
    memberProtopractices = []
} = {}) => {
    const userFindOne = jest.fn().mockResolvedValue({ id: CALLER_ID, school: callerSchool });
    const userFindMany = jest.fn().mockResolvedValue(users);
    const schoolFindOne = jest
        .fn()
        .mockResolvedValue(callerSchool ? { ...callerSchool, tandemSchools } : null);
    const documentsFindMany = jest.fn().mockResolvedValue(memberProtopractices);

    const strapi = {
        db: {
            query: jest.fn((uid) =>
                uid === SCHOOL_UID
                    ? { findOne: schoolFindOne }
                    : { findOne: userFindOne, findMany: userFindMany }
            )
        },
        documents: jest.fn(() => ({ findMany: documentsFindMany })),
        log: { warn: jest.fn(), error: jest.fn() }
    };
    global.strapi = strapi;
    return { strapi, userFindOne, userFindMany, schoolFindOne, documentsFindMany };
};

const relation = (ids) => ({ set: ids.map(String) });

/** What the create modal sends, with each part overridable. */
const makeCtx = ({
    userId = CALLER_ID,
    accountType = 'teacher',
    ownerIds = [CALLER_ID, TANDEM_TEACHER_ID],
    memberIds = [CALLER_ID, COLLEAGUE_ID, TANDEM_TEACHER_ID],
    schoolIds = [OWN_SCHOOL_ID, TANDEM_SCHOOL_ID],
    groupAccounts = [
        { groupname: 'Klasse 2', password: 'secret', school: relation([OWN_SCHOOL_ID]) },
        { groupname: 'Klasa 2', password: 'secret', school: relation([TANDEM_SCHOOL_ID]) }
    ],
    base = undefined
} = {}) => ({
    state: { user: userId === null ? null : { id: userId, accountType } },
    request: {
        body: {
            base:
                base === undefined
                    ? {
                          title: 'Tandem',
                          owners: relation(ownerIds),
                          members: relation(memberIds),
                          schools: relation(schoolIds)
                      }
                    : base,
            groupAccounts
        }
    }
});

const run = (ctx) => canCreate(ctx, {}, { strapi: global.strapi });

afterEach(() => {
    jest.clearAllMocks();
    delete global.strapi;
});

describe('can-create policy', () => {
    it('allows the payload the create modal sends', async () => {
        mockStrapi();

        await expect(run(makeCtx())).resolves.toBe(true);
    });

    it('allows a protopractice without members', async () => {
        mockStrapi();

        await expect(run(makeCtx({ memberIds: [] }))).resolves.toBe(true);
    });

    it('loads owners and members in one lookup', async () => {
        const { userFindMany } = mockStrapi();

        await run(makeCtx({ ownerIds: [CALLER_ID, TANDEM_TEACHER_ID], memberIds: [CALLER_ID] }));

        expect(userFindMany).toHaveBeenCalledTimes(1);
    });

    describe('owners', () => {
        it('denies a caller who is not among the owners', async () => {
            const { schoolFindOne } = mockStrapi();

            await expect(run(makeCtx({ ownerIds: [TANDEM_TEACHER_ID] }))).resolves.toBe(false);
            // Rejected before any lookup that could authorise it.
            expect(schoolFindOne).not.toHaveBeenCalled();
        });

        // An owner passes `is-pp-owner` and `can-create-group-accounts`: a pupil login would
        // administrate the protopractice and reset its other group accounts' passwords.
        it('denies naming a group account as owner', async () => {
            mockStrapi({ users: [...TEACHERS, pupilGroup(OWN_PUPIL_GROUP_ID, OWN_SCHOOL_ID)] });
            const ctx = makeCtx({ ownerIds: [CALLER_ID, OWN_PUPIL_GROUP_ID] });

            await expect(run(ctx)).resolves.toBe(false);
            expect(global.strapi.log.warn).toHaveBeenCalledWith(
                expect.stringContaining(`group account ${OWN_PUPIL_GROUP_ID} an owner`)
            );
        });

        it('denies an unknown owner', async () => {
            mockStrapi();

            await expect(run(makeCtx({ ownerIds: [CALLER_ID, 404] }))).resolves.toBe(false);
        });
    });

    describe('schools', () => {
        it("denies leaving out the caller's own school", async () => {
            mockStrapi();

            await expect(run(makeCtx({ schoolIds: [TANDEM_SCHOOL_ID] }))).resolves.toBe(false);
        });

        // Everything downstream is authorised against `base.schools`.
        it('denies a school that is neither the own school nor a tandem of it', async () => {
            mockStrapi();
            const ctx = makeCtx({ schoolIds: [OWN_SCHOOL_ID, FOREIGN_SCHOOL_ID] });

            await expect(run(ctx)).resolves.toBe(false);
        });

        it('denies a caller without a school', async () => {
            mockStrapi({ callerSchool: null });

            await expect(run(makeCtx())).resolves.toBe(false);
        });
    });

    describe('group accounts', () => {
        it('denies creating one for a school outside the protopractice', async () => {
            mockStrapi();
            const ctx = makeCtx({
                groupAccounts: [{ groupname: 'x', school: relation([FOREIGN_SCHOOL_ID]) }]
            });

            await expect(run(ctx)).resolves.toBe(false);
        });

        it('denies one without a school', async () => {
            mockStrapi();

            await expect(run(makeCtx({ groupAccounts: [{ groupname: 'x' }] }))).resolves.toBe(
                false
            );
        });
    });

    describe('members', () => {
        // The finding: a foreign school's pupils became reachable through `PUT /group-account/:id`.
        it('denies planting a group account of a school outside the protopractice', async () => {
            mockStrapi({
                users: [...TEACHERS, pupilGroup(FOREIGN_PUPIL_GROUP_ID, FOREIGN_SCHOOL_ID)]
            });
            const ctx = makeCtx({ memberIds: [CALLER_ID, FOREIGN_PUPIL_GROUP_ID] });

            await expect(run(ctx)).resolves.toBe(false);
        });

        // Even inside the tandem: an account that already works somewhere is not free to claim.
        it('denies claiming a group account that belongs to another protopractice', async () => {
            mockStrapi({
                users: [...TEACHERS, pupilGroup(OWN_PUPIL_GROUP_ID, OWN_SCHOOL_ID)],
                memberProtopractices: [{ documentId: 'pp-other' }]
            });
            const ctx = makeCtx({ memberIds: [CALLER_ID, OWN_PUPIL_GROUP_ID] });

            await expect(run(ctx)).resolves.toBe(false);
        });

        it('allows an unattached group account of a participating school', async () => {
            mockStrapi({
                users: [...TEACHERS, pupilGroup(OWN_PUPIL_GROUP_ID, OWN_SCHOOL_ID)],
                memberProtopractices: []
            });
            const ctx = makeCtx({ memberIds: [CALLER_ID, OWN_PUPIL_GROUP_ID] });

            await expect(run(ctx)).resolves.toBe(true);
        });

        // A member id that resolves to nothing cannot be classified, so it is refused.
        it('denies an unknown member', async () => {
            mockStrapi();

            await expect(run(makeCtx({ memberIds: [CALLER_ID, 404] }))).resolves.toBe(false);
        });
    });

    describe('fail closed', () => {
        it('denies a request without a user (API token) and does not query', async () => {
            const { userFindOne, schoolFindOne } = mockStrapi();

            await expect(run(makeCtx({ userId: null }))).resolves.toBe(false);
            expect(userFindOne).not.toHaveBeenCalled();
            expect(schoolFindOne).not.toHaveBeenCalled();
        });

        it('denies a group account trying to create a protopractice', async () => {
            mockStrapi();

            await expect(run(makeCtx({ accountType: 'pupils_group' }))).resolves.toBe(false);
        });

        it('denies a body without a base', async () => {
            mockStrapi();

            await expect(run(makeCtx({ base: null }))).resolves.toBe(false);
        });

        // `connect` states a delta, not a result — no rule here could check it.
        it('denies relations sent as connect instead of set', async () => {
            mockStrapi();
            const ctx = makeCtx();
            ctx.request.body.base.members = { connect: [String(COLLEAGUE_ID)] };

            await expect(run(ctx)).resolves.toBe(false);
        });
    });
});
