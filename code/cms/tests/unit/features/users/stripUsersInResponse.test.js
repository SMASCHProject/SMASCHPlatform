const { stripUsersInResponse } = require('../../../../src/features/users/stripUsersInResponse');
const { getModel } = require('../../../support/realModels');

const PP = 'api::protopractic.protopractic';

const school = (id, tandemIds = []) => ({
    id,
    documentId: `school-${id}`,
    tandemSchools: tandemIds.map((tandemId) => ({ id: tandemId }))
});

/** Rows as `findUsersForVisibility` loads them. */
const VISIBILITY_ROWS = [
    { id: 1, accountType: 'teacher', school: school(10, [20]) },
    { id: 2, accountType: 'teacher', school: school(20) },
    { id: 3, accountType: 'teacher', school: school(30) },
    { id: 5, accountType: 'pupils_group', school: school(10) }
];

const VIEWER = VISIBILITY_ROWS[0];

/** A populated user row as the stock sanitizer leaves it. */
const userRow = (id, overrides = {}) => ({
    id,
    documentId: `user-${id}`,
    username: `user${id}`,
    email: `user${id}@example.org`,
    accountType: 'teacher',
    allowedToContact: 'school',
    profileVisibility: 'school',
    schoolEditRights: 'admin',
    confirmed: true,
    blocked: false,
    provider: 'local',
    hasSeenWelcome: true,
    ...overrides
});

let findMany;

beforeEach(() => {
    findMany = jest.fn(({ where }) =>
        Promise.resolve(VISIBILITY_ROWS.filter(({ id }) => where.id.$in.includes(id)))
    );
    global.strapi = { getModel, db: { query: jest.fn().mockReturnValue({ findMany }) } };
});

afterEach(() => {
    delete global.strapi;
});

describe('stripUsersInResponse', () => {
    const protopractice = () => ({
        id: 7,
        documentId: 'pp-7',
        isFinished: false,
        base: {
            id: 70,
            title: 'PP',
            owners: [userRow(1), userRow(2, { allowedToContact: 'school_and_tandem' })],
            members: [userRow(3), userRow(5, { accountType: 'pupils_group' })],
            schools: [
                {
                    ...school(10),
                    name: 'Own school',
                    members: [userRow(1), userRow(4, { allowedToContact: 'nobody' })]
                }
            ]
        }
    });

    it('reduces every user row along the schema, including relations of relations', async () => {
        const [stripped] = await stripUsersInResponse([protopractice()], PP, VIEWER);
        const { owners, members, schools } = stripped.base;

        // own row untouched
        expect(owners[0]).toEqual(userRow(1));
        // tandem teacher, contact allowed for the tandem: email stays, school rights do not
        expect(owners[1]).toMatchObject({ email: 'user2@example.org', canContact: true });
        expect(owners[1]).not.toHaveProperty('schoolEditRights');
        expect(owners[1]).not.toHaveProperty('profileVisibility');
        // teacher of an unrelated school
        expect(members[0]).toMatchObject({ canContact: false });
        expect(members[0]).not.toHaveProperty('email');
        // pupil group
        expect(members[1]).toEqual({
            id: 5,
            documentId: 'user-5',
            username: 'user5',
            accountType: 'pupils_group'
        });
        // user 4 is unknown to the lookup: no relation, fail closed
        expect(schools[0].members[1]).not.toHaveProperty('email');
        expect(schools[0].members[1]).not.toHaveProperty('schoolEditRights');
        expect(schools[0].name).toBe('Own school');
    });

    it('loads the school relations of all rows in one query', async () => {
        await stripUsersInResponse([protopractice(), protopractice()], PP, VIEWER);

        expect(findMany).toHaveBeenCalledTimes(1);
        expect(findMany.mock.calls[0][0].where.id.$in.sort()).toEqual([1, 2, 3, 4, 5]);
    });

    it('does not query without user rows and leaves the input untouched', async () => {
        const pp = { id: 7, documentId: 'pp-7', base: { id: 70, title: 'PP' } };

        await expect(stripUsersInResponse(pp, PP, VIEWER)).resolves.toBe(pp);
        expect(findMany).not.toHaveBeenCalled();

        const input = protopractice();
        const snapshot = structuredClone(input);
        await stripUsersInResponse(input, PP, VIEWER);
        expect(input).toEqual(snapshot);
    });

    it('reaches authors inside dynamic zones', async () => {
        const tab = {
            id: 1,
            content: [
                {
                    __component: 'building-block.bb-post-board',
                    id: 2,
                    postContainer: [
                        {
                            id: 3,
                            postSections: [
                                { id: 4, posts: [{ id: 5, author: userRow(3), comments: [] }] }
                            ]
                        }
                    ]
                }
            ]
        };

        const stripped = await stripUsersInResponse(tab, 'api::tab.tab', VIEWER);

        const [post] = stripped.content[0].postContainer[0].postSections[0].posts;
        expect(post.author).not.toHaveProperty('email');
    });
});
