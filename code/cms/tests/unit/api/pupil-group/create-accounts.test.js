const fs = require('fs');
const path = require('path');

const controller = require('../../../../src/api/pupil-group/controllers/pupil-group');

const PROTOPRACTICE_ID = 'pp-1';
const AUTHENTICATED_ROLE_ID = 3;

const groupAccounts = [
    {
        groupname: 'Klasse 2',
        teacherEmail: 'teacher@example.org',
        password: 'plain-text-secret',
        school: 7
    }
];

/**
 * The controller reads role via the query engine, creates users via the
 * users-permissions service and finally moves the new ids into the protopractice's
 * members relation through the document service.
 */
const mockStrapi = ({ existingUsernames = [] } = {}) => {
    const add = jest.fn((values) => Promise.resolve({ id: 99, ...values }));
    const roleFindOne = jest.fn().mockResolvedValue({ id: AUTHENTICATED_ROLE_ID });
    const queryCreate = jest.fn();
    // The name pre-check reads the user table; it must never write through it.
    const queryFindMany = jest
        .fn()
        .mockResolvedValue(existingUsernames.map((username) => ({ username })));

    const docFindOne = jest.fn().mockResolvedValue({
        base: { members: [{ id: 1 }], owners: [{ id: 2 }], schools: [{ id: 7 }] }
    });
    const docUpdate = jest.fn().mockResolvedValue({ documentId: PROTOPRACTICE_ID });

    const query = jest
        .fn()
        .mockReturnValue({ findOne: roleFindOne, findMany: queryFindMany, create: queryCreate });

    const strapi = {
        query,
        db: { query },
        plugin: jest.fn().mockReturnValue({ service: jest.fn().mockReturnValue({ add }) }),
        documents: jest.fn().mockReturnValue({ findOne: docFindOne, update: docUpdate }),
        log: { info: jest.fn(), warn: jest.fn(), error: jest.fn() }
    };

    global.strapi = strapi;
    return { strapi, add, query, queryCreate, queryFindMany, docUpdate };
};

const CALLER = { id: 2, email: 'caller@example.org' };

const ctxFor = (body, user = CALLER) => ({
    request: { body },
    state: { user },
    send: jest.fn(),
    badRequest: jest.fn(),
    notFound: jest.fn(),
    throw: jest.fn()
});

describe('pupil-group createAccounts', () => {
    afterEach(() => {
        delete global.strapi;
        jest.clearAllMocks();
    });

    it('creates group accounts through the hashing users-permissions service', async () => {
        const { strapi, add } = mockStrapi();
        const ctx = ctxFor({ groupAccounts, protopracticeId: PROTOPRACTICE_ID });

        await controller.createAccounts(ctx);

        expect(strapi.plugin).toHaveBeenCalledWith('users-permissions');
        expect(add).toHaveBeenCalledTimes(1);
        expect(add).toHaveBeenCalledWith(
            expect.objectContaining({
                username: 'Klasse 2',
                email: CALLER.email,
                accountType: 'pupils_group',
                role: AUTHENTICATED_ROLE_ID
            })
        );
    });

    // The email is where the account's password recovery goes, so the body must not decide it.
    it('ignores the teacherEmail from the body and uses the caller', async () => {
        const { add } = mockStrapi();

        await controller.createAccounts(
            ctxFor({ groupAccounts, protopracticeId: PROTOPRACTICE_ID })
        );

        expect(add.mock.calls[0][0].email).toBe(CALLER.email);
        expect(add.mock.calls[0][0].email).not.toBe('teacher@example.org');
    });

    it('rejects a request without a caller email', async () => {
        const { add } = mockStrapi();
        // `undefined` would fall back to the default parameter and silently test the wrong thing.
        const ctx = ctxFor({ groupAccounts, protopracticeId: PROTOPRACTICE_ID }, null);

        await controller.createAccounts(ctx);

        expect(ctx.badRequest).toHaveBeenCalled();
        expect(add).not.toHaveBeenCalled();
    });

    it('hands the password over untouched so the document service hashes it exactly once', async () => {
        const { add } = mockStrapi();

        await controller.createAccounts(
            ctxFor({ groupAccounts, protopracticeId: PROTOPRACTICE_ID })
        );

        // Pre-hashing here would make the document service hash the hash.
        expect(add.mock.calls[0][0].password).toBe('plain-text-secret');
    });

    it('never writes a user through the query engine, which would skip hashing', async () => {
        const { queryCreate } = mockStrapi();

        await controller.createAccounts(
            ctxFor({ groupAccounts, protopracticeId: PROTOPRACTICE_ID })
        );

        expect(queryCreate).not.toHaveBeenCalled();
    });

    // `add` runs once per account; a collision in the middle used to leave the earlier accounts
    // created, unattached, and the caller with a 500.
    it('creates nothing when a name is already taken', async () => {
        const { add, docUpdate } = mockStrapi({ existingUsernames: ['klasse 2'] });
        const ctx = ctxFor({ groupAccounts, protopracticeId: PROTOPRACTICE_ID });

        await controller.createAccounts(ctx);

        expect(ctx.badRequest).toHaveBeenCalledWith('USERNAME_TAKEN', { usernames: ['Klasse 2'] });
        expect(add).not.toHaveBeenCalled();
        expect(docUpdate).not.toHaveBeenCalled();
    });

    it('creates nothing when the batch names the same account twice', async () => {
        const { add } = mockStrapi();
        const ctx = ctxFor({
            groupAccounts: [...groupAccounts, { ...groupAccounts[0], groupname: 'KLASSE 2' }],
            protopracticeId: PROTOPRACTICE_ID
        });

        await controller.createAccounts(ctx);

        expect(ctx.badRequest).toHaveBeenCalledWith('USERNAME_TAKEN', {
            usernames: ['Klasse 2', 'KLASSE 2']
        });
        expect(add).not.toHaveBeenCalled();
    });

    it('adds the created accounts to the protopractice members', async () => {
        const { docUpdate } = mockStrapi();

        await controller.createAccounts(
            ctxFor({ groupAccounts, protopracticeId: PROTOPRACTICE_ID })
        );

        expect(docUpdate).toHaveBeenCalledWith(
            expect.objectContaining({
                documentId: PROTOPRACTICE_ID,
                data: expect.objectContaining({
                    base: expect.objectContaining({ members: { set: [1, 99] } })
                })
            })
        );
    });

    it('rejects a request without group accounts', async () => {
        mockStrapi();
        const ctx = ctxFor({ protopracticeId: PROTOPRACTICE_ID });

        await controller.createAccounts(ctx);

        expect(ctx.badRequest).toHaveBeenCalled();
    });
});

/**
 * createProtopractice contains a second copy of this creation logic. Mocking its full
 * dependency chain (blueprints, tab copies) would test everything except the line that
 * matters, so this guards the source directly.
 */
describe('user creation paths', () => {
    const sources = [
        'src/api/pupil-group/controllers/pupil-group.js',
        'src/api/protopractic/services/createProtopractice.js'
    ];

    it.each(sources)('%s does not create users through the query engine', (relativePath) => {
        // Paths come from the hardcoded list above, not from input.
        // eslint-disable-next-line security/detect-non-literal-fs-filename
        const source = fs.readFileSync(path.join(__dirname, '../../../..', relativePath), 'utf8');

        // `strapi.query('plugin::users-permissions.user').create(...)` stores the password
        // verbatim, leaving the account unable to log in.
        expect(source).not.toMatch(
            /query\(\s*['"]plugin::users-permissions\.user['"]\s*\)\s*\.\s*create/
        );
    });
});
