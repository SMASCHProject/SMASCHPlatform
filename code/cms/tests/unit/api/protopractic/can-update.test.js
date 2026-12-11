const canUpdate = require('../../../../src/api/protopractic/policies/can-update');

/*
`is-pp-owner` answers who may write, this one what. An owner could write every relation of the
record: `tabs` (which would put a foreign tab under a second protopractice and make
`findProtopracticeForTab` ambiguous), `base.schools` (which is what the group-account rules
authorise against) and `base.members` (which is how a foreign group account became reachable).

The allowed payloads are the four `mapUpdateProtopracticeForm` mappers plus `{ isFinished }`:
each one resends `title`, `owners`, `members` and `schools` as `{ set: [...] }`. All
three lists are required whenever `base` is sent: Strapi recreates a component that arrives
without an `id`, so a list left out would be emptied, not kept.
*/

const OWNER_ID = 1;
const SECOND_OWNER_ID = 2;
const MEMBER_ID = 3;
const NEW_TEACHER_ID = 4;
const OUTSIDER_ID = 5;
const PUPIL_GROUP_ID = 50;
const FOREIGN_PUPIL_GROUP_ID = 51;
const OWN_SCHOOL_ID = 7;
const TANDEM_SCHOOL_ID = 8;
const FOREIGN_SCHOOL_ID = 9;

const DOCUMENT_ID = 'pp-1';
const NO_ID = Symbol('no document id');

const school = (id) => ({ id, documentId: `school-${id}` });
const person = (id, accountType, schoolId) => ({
    id,
    documentId: `user-${id}`,
    accountType,
    school: school(schoolId)
});

const storedProtopractice = {
    documentId: DOCUMENT_ID,
    base: {
        owners: [
            person(OWNER_ID, 'teacher', OWN_SCHOOL_ID),
            person(SECOND_OWNER_ID, 'teacher', TANDEM_SCHOOL_ID)
        ],
        members: [
            person(MEMBER_ID, 'teacher', OWN_SCHOOL_ID),
            person(PUPIL_GROUP_ID, 'pupils_group', OWN_SCHOOL_ID)
        ],
        schools: [school(OWN_SCHOOL_ID), school(TANDEM_SCHOOL_ID)]
    }
};

const mockStrapi = ({ protopractice = storedProtopractice, addedUsers = [] } = {}) => {
    const findOne = jest.fn().mockResolvedValue(protopractice);
    const userFindMany = jest.fn().mockResolvedValue(addedUsers);

    const strapi = {
        documents: jest.fn(() => ({ findOne })),
        db: { query: jest.fn(() => ({ findMany: userFindMany })) },
        log: { warn: jest.fn(), error: jest.fn() }
    };
    global.strapi = strapi;
    return { strapi, findOne, userFindMany };
};

const relation = (ids) => ({ set: ids.map(String) });

/** The shape all four mappers produce: every list resent, changed or not. */
const baseBody = ({
    ownerIds = [OWNER_ID, SECOND_OWNER_ID],
    memberIds = [MEMBER_ID, PUPIL_GROUP_ID],
    schoolIds = [OWN_SCHOOL_ID, TANDEM_SCHOOL_ID]
} = {}) => ({
    title: 'Tandem',
    owners: relation(ownerIds),
    members: relation(memberIds),
    schools: relation(schoolIds)
});

const makeCtx = ({
    userId = OWNER_ID,
    documentId = DOCUMENT_ID,
    data = { base: baseBody() }
} = {}) => ({
    state: { user: userId === null ? null : { id: userId, accountType: 'teacher' } },
    params: documentId === NO_ID ? {} : { id: documentId },
    request: { body: { data } }
});

const run = (ctx) => canUpdate(ctx, {}, { strapi: global.strapi });

afterEach(() => {
    jest.clearAllMocks();
    delete global.strapi;
});

describe('can-update policy', () => {
    describe('what the frontend sends', () => {
        it('allows an unchanged base (title rename)', async () => {
            mockStrapi();

            await expect(run(makeCtx())).resolves.toBe(true);
        });

        it('allows finishing a protopractice without loading it', async () => {
            const { findOne } = mockStrapi();

            await expect(run(makeCtx({ data: { isFinished: true } }))).resolves.toBe(true);
            expect(findOne).not.toHaveBeenCalled();
        });

        it('allows promoting a member to owner', async () => {
            mockStrapi();
            const data = {
                base: baseBody({
                    ownerIds: [OWNER_ID, SECOND_OWNER_ID, MEMBER_ID],
                    memberIds: [PUPIL_GROUP_ID]
                })
            };

            await expect(run(makeCtx({ data }))).resolves.toBe(true);
        });

        // The dropdown lets an owner step down as long as another admin of their school remains,
        // so "the caller stays an owner" would break a real flow.
        it('allows an owner to demote themselves', async () => {
            mockStrapi();
            const data = {
                base: baseBody({
                    ownerIds: [SECOND_OWNER_ID],
                    memberIds: [MEMBER_ID, PUPIL_GROUP_ID, OWNER_ID]
                })
            };

            await expect(run(makeCtx({ data }))).resolves.toBe(true);
        });

        it('allows adding a teacher of a participating school', async () => {
            mockStrapi({ addedUsers: [person(NEW_TEACHER_ID, 'teacher', TANDEM_SCHOOL_ID)] });
            const data = {
                base: baseBody({ memberIds: [MEMBER_ID, PUPIL_GROUP_ID, NEW_TEACHER_ID] })
            };

            await expect(run(makeCtx({ data }))).resolves.toBe(true);
        });
    });

    describe('tabs', () => {
        // A tab under two protopractices makes `findProtopracticeForTab` ambiguous.
        it('denies writing tabs and never loads the protopractice', async () => {
            const { findOne } = mockStrapi();
            const data = { tabs: { connect: ['tab-of-another-pp'] } };

            await expect(run(makeCtx({ data }))).resolves.toBe(false);
            expect(findOne).not.toHaveBeenCalled();
            expect(global.strapi.log.warn).toHaveBeenCalledWith(expect.stringContaining('tabs'));
        });

        it('denies writing tabs alongside a legitimate base', async () => {
            mockStrapi();
            const data = { base: baseBody(), tabs: { set: ['tab-1'] } };

            await expect(run(makeCtx({ data }))).resolves.toBe(false);
        });
    });

    describe('owners', () => {
        it('denies promoting somebody who does not take part', async () => {
            mockStrapi();
            const data = { base: baseBody({ ownerIds: [OWNER_ID, OUTSIDER_ID] }) };

            await expect(run(makeCtx({ data }))).resolves.toBe(false);
        });

        it('denies promoting a group account', async () => {
            mockStrapi();
            const data = { base: baseBody({ ownerIds: [OWNER_ID, PUPIL_GROUP_ID] }) };

            await expect(run(makeCtx({ data }))).resolves.toBe(false);
        });

        // Without owners nothing can ever authorise against the protopractice again.
        it('denies emptying the owner list', async () => {
            mockStrapi();
            const data = { base: baseBody({ ownerIds: [] }) };

            await expect(run(makeCtx({ data }))).resolves.toBe(false);
        });
    });

    describe('base as a whole', () => {
        // `updateOrCreateComponent` recreates a component without `id`, so a `base` that leaves
        // `owners` out would be written back with an empty owner list — the same outcome the
        // rule above refuses, reached without ever sending `owners`.
        it('denies a base that leaves a relation list out and never loads the protopractice', async () => {
            const { findOne } = mockStrapi();
            const withoutOwners = baseBody();
            delete withoutOwners.owners;
            const data = { base: withoutOwners };

            await expect(run(makeCtx({ data }))).resolves.toBe(false);
            expect(findOne).not.toHaveBeenCalled();
            expect(global.strapi.log.warn).toHaveBeenCalledWith(
                expect.stringContaining('without owners')
            );
        });

        it('denies a title-only base', async () => {
            mockStrapi();
            const data = { base: { title: 'Renamed' } };

            await expect(run(makeCtx({ data }))).resolves.toBe(false);
        });

        // `base: null` removes the component, owners included.
        it('denies removing the base', async () => {
            const { findOne } = mockStrapi();

            await expect(run(makeCtx({ data: { base: null } }))).resolves.toBe(false);
            expect(findOne).not.toHaveBeenCalled();
        });
    });

    describe('members', () => {
        // The planting step of the group-account takeover.
        it('denies adding a group account', async () => {
            mockStrapi({
                addedUsers: [person(FOREIGN_PUPIL_GROUP_ID, 'pupils_group', OWN_SCHOOL_ID)]
            });
            const data = {
                base: baseBody({ memberIds: [MEMBER_ID, PUPIL_GROUP_ID, FOREIGN_PUPIL_GROUP_ID] })
            };

            await expect(run(makeCtx({ data }))).resolves.toBe(false);
        });

        it('denies adding a teacher of a school that does not take part', async () => {
            mockStrapi({ addedUsers: [person(OUTSIDER_ID, 'teacher', FOREIGN_SCHOOL_ID)] });
            const data = {
                base: baseBody({ memberIds: [MEMBER_ID, PUPIL_GROUP_ID, OUTSIDER_ID] })
            };

            await expect(run(makeCtx({ data }))).resolves.toBe(false);
        });

        it('denies an unknown member', async () => {
            mockStrapi({ addedUsers: [] });
            const data = { base: baseBody({ memberIds: [MEMBER_ID, PUPIL_GROUP_ID, 404] }) };

            await expect(run(makeCtx({ data }))).resolves.toBe(false);
        });

        it('denies members sent as connect instead of set', async () => {
            mockStrapi();
            const data = { base: { ...baseBody(), members: { connect: [String(MEMBER_ID)] } } };

            await expect(run(makeCtx({ data }))).resolves.toBe(false);
        });

        it('allows dropping a member', async () => {
            const { userFindMany } = mockStrapi();
            const data = { base: baseBody({ memberIds: [PUPIL_GROUP_ID] }) };

            await expect(run(makeCtx({ data }))).resolves.toBe(true);
            expect(userFindMany).not.toHaveBeenCalled();
        });
    });

    describe('schools', () => {
        it('denies adding a school', async () => {
            mockStrapi();
            const data = {
                base: baseBody({ schoolIds: [OWN_SCHOOL_ID, TANDEM_SCHOOL_ID, FOREIGN_SCHOOL_ID] })
            };

            await expect(run(makeCtx({ data }))).resolves.toBe(false);
        });

        it('denies swapping a school', async () => {
            mockStrapi();
            const data = { base: baseBody({ schoolIds: [OWN_SCHOOL_ID, FOREIGN_SCHOOL_ID] }) };

            await expect(run(makeCtx({ data }))).resolves.toBe(false);
        });
    });

    describe('fail closed', () => {
        it('denies a request without a user (API token)', async () => {
            const { findOne } = mockStrapi();

            await expect(run(makeCtx({ userId: null }))).resolves.toBe(false);
            expect(findOne).not.toHaveBeenCalled();
        });

        it('denies without a document id', async () => {
            mockStrapi();

            await expect(run(makeCtx({ documentId: NO_ID }))).resolves.toBe(false);
        });

        it('denies when the protopractice does not exist', async () => {
            mockStrapi({ protopractice: null });

            await expect(run(makeCtx())).resolves.toBe(false);
        });
    });
});
