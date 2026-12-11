const canEditSchool = require('../../../../src/api/school/policies/can-edit-school');

const OWN_SCHOOL = 'school-own';
const OTHER_SCHOOL = 'school-other';

// NO_TARGET is an explicit marker: passing `targetId: undefined` would fall back to the default
// parameter and silently test the wrong thing.
const NO_TARGET = Symbol('no target id');

const makeCtx = ({
    userId = 1,
    rights = 'admin',
    targetId = OWN_SCHOOL,
    data = { website: 'https://example.org' },
    noUser = false
} = {}) => ({
    state: { user: noUser ? undefined : { id: userId, schoolEditRights: rights } },
    params: targetId === NO_TARGET ? {} : { id: targetId },
    request: { body: { data } }
});

/* The policy reads the issuer through the query engine, because `ctx.state.user` carries the
 * scalar fields only — the school relation is not on it.
 */
const mockStrapi = (issuerSchoolDocumentId) => {
    const warn = jest.fn();
    global.strapi = {
        db: {
            query: () => ({
                findOne: jest.fn(() =>
                    Promise.resolve({
                        id: 1,
                        school:
                            issuerSchoolDocumentId === null
                                ? null
                                : { documentId: issuerSchoolDocumentId }
                    })
                )
            })
        },
        log: { warn }
    };
    return { warn };
};

const run = (ctx) => canEditSchool(ctx, {}, { strapi: global.strapi });

describe('can-edit-school policy', () => {
    afterEach(() => {
        delete global.strapi;
        jest.restoreAllMocks();
    });

    it.each(['admin', 'editor'])('allows an %s to edit their own school', async (rights) => {
        mockStrapi(OWN_SCHOOL);

        await expect(run(makeCtx({ rights }))).resolves.toBe(true);
    });

    // Mirrors `hasEditRights` in the frontend, which excludes plain members.
    it('denies a member without edit rights', async () => {
        const { warn } = mockStrapi(OWN_SCHOOL);

        await expect(run(makeCtx({ rights: 'member' }))).resolves.toBe(false);
        expect(warn).toHaveBeenCalled();
    });

    // The actual hole: every authenticated user could rewrite every school.
    it('denies editing a different school', async () => {
        const { warn } = mockStrapi(OTHER_SCHOOL);

        await expect(run(makeCtx())).resolves.toBe(false);
        expect(warn).toHaveBeenCalled();
    });

    it('denies a user without a school', async () => {
        mockStrapi(null);

        await expect(run(makeCtx())).resolves.toBe(false);
    });

    /* `members` moves the foreign key on the user rows, `tandemSchools` grants read access to
     * schools set to `school_and_tandem`. Both are blocked even for an admin of that school.
     */
    it.each(['members', 'tandemSchools'])('denies writing %s', async (field) => {
        const { warn } = mockStrapi(OWN_SCHOOL);

        await expect(run(makeCtx({ data: { [field]: [4] } }))).resolves.toBe(false);
        expect(warn).toHaveBeenCalledWith(expect.stringContaining(field));
    });

    it('denies without a logged-in user', async () => {
        mockStrapi(OWN_SCHOOL);

        await expect(run(makeCtx({ noUser: true }))).resolves.toBe(false);
    });

    // A missing route parameter must be a clean denial, not a crash turned into a 500.
    it('denies when the document id is missing', async () => {
        mockStrapi(OWN_SCHOOL);

        await expect(run(makeCtx({ targetId: NO_TARGET }))).resolves.toBe(false);
    });

    // An empty body is a valid request; it must not be mistaken for a locked field.
    it('allows an empty data object', async () => {
        mockStrapi(OWN_SCHOOL);

        await expect(run(makeCtx({ data: {} }))).resolves.toBe(true);
    });
});
