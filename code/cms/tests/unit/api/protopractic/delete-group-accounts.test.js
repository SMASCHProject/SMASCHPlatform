const {
    deleteGroupAccounts
} = require('../../../../src/api/protopractic/services/deleteGroupAccounts');

/*
Deleting a protopractice deleted every `pupils_group` in its `base.members` — a list its owner
writes. Together with a free `POST /protopractics` that was a way to delete foreign pupils'
accounts. The service now only deletes accounts of the schools taking part and only when no
other protopractice still lists them.
*/

const DOCUMENT_ID = 'pp-1';
const OWN_SCHOOL_ID = 7;
const TANDEM_SCHOOL_ID = 8;
const FOREIGN_SCHOOL_ID = 9;

const OWN_GROUP_ID = 50;
const TANDEM_GROUP_ID = 51;
const FOREIGN_GROUP_ID = 52;
const SHARED_GROUP_ID = 53;
const TEACHER_ID = 3;

const school = (id) => ({ id, documentId: `school-${id}` });
const groupAccount = (id, schoolId) => ({
    id,
    accountType: 'pupils_group',
    school: school(schoolId)
});

const protopractice = (members) => ({
    documentId: DOCUMENT_ID,
    base: {
        members,
        schools: [school(OWN_SCHOOL_ID), school(TANDEM_SCHOOL_ID)]
    }
});

/**
 * `findProtopracticesForMember` runs per group account, filtered by member id — `byMember` is
 * what that reverse lookup answers with, including the protopractice being deleted.
 */
const mockStrapi = ({ document, byMember = {} } = {}) => {
    const findOne = jest.fn().mockResolvedValue(document);
    const findMany = jest.fn(({ filters }) =>
        Promise.resolve(byMember[String(filters.base.members.id)] ?? [])
    );
    const deleteUser = jest.fn().mockResolvedValue({});

    const strapi = {
        documents: jest.fn(() => ({ findOne, findMany })),
        query: jest.fn(() => ({ delete: deleteUser })),
        log: { warn: jest.fn(), error: jest.fn() }
    };
    global.strapi = strapi;
    return { strapi, findOne, deleteUser };
};

const ctx = { params: { id: DOCUMENT_ID } };

const deletedIds = (deleteUser) => deleteUser.mock.calls.map(([{ where }]) => where.id);

afterEach(() => {
    jest.clearAllMocks();
    delete global.strapi;
});

describe('deleteGroupAccounts', () => {
    it('deletes the group accounts of both participating schools', async () => {
        const { deleteUser } = mockStrapi({
            document: protopractice([
                groupAccount(OWN_GROUP_ID, OWN_SCHOOL_ID),
                groupAccount(TANDEM_GROUP_ID, TANDEM_SCHOOL_ID)
            ]),
            byMember: {
                [OWN_GROUP_ID]: [{ documentId: DOCUMENT_ID }],
                [TANDEM_GROUP_ID]: [{ documentId: DOCUMENT_ID }]
            }
        });

        await deleteGroupAccounts(ctx);

        expect(deletedIds(deleteUser)).toEqual([OWN_GROUP_ID, TANDEM_GROUP_ID]);
    });

    it('leaves teacher members alone', async () => {
        const { deleteUser } = mockStrapi({
            document: protopractice([
                { id: TEACHER_ID, accountType: 'teacher', school: school(OWN_SCHOOL_ID) }
            ])
        });

        await deleteGroupAccounts(ctx);

        expect(deleteUser).not.toHaveBeenCalled();
    });

    // A planted account: its school never took part in this protopractice.
    it('keeps an account of a school that does not take part, and logs it', async () => {
        const { deleteUser } = mockStrapi({
            document: protopractice([groupAccount(FOREIGN_GROUP_ID, FOREIGN_SCHOOL_ID)])
        });

        await deleteGroupAccounts(ctx);

        expect(deleteUser).not.toHaveBeenCalled();
        expect(global.strapi.log.warn).toHaveBeenCalledWith(
            expect.stringContaining(String(FOREIGN_GROUP_ID))
        );
    });

    it('keeps an account another protopractice still lists, and logs it', async () => {
        const { deleteUser } = mockStrapi({
            document: protopractice([groupAccount(SHARED_GROUP_ID, OWN_SCHOOL_ID)]),
            byMember: {
                [SHARED_GROUP_ID]: [{ documentId: DOCUMENT_ID }, { documentId: 'pp-other' }]
            }
        });

        await deleteGroupAccounts(ctx);

        expect(deleteUser).not.toHaveBeenCalled();
        expect(global.strapi.log.warn).toHaveBeenCalledWith(expect.stringContaining('pp-other'));
    });

    it('keeps an account without a school', async () => {
        const { deleteUser } = mockStrapi({
            document: protopractice([{ id: OWN_GROUP_ID, accountType: 'pupils_group' }])
        });

        await deleteGroupAccounts(ctx);

        expect(deleteUser).not.toHaveBeenCalled();
    });

    // Used to throw on `protopractice.base`, which the controller turns into a 500.
    it('does nothing when the protopractice is gone', async () => {
        const { deleteUser } = mockStrapi({ document: null });

        await expect(deleteGroupAccounts(ctx)).resolves.toBeUndefined();
        expect(deleteUser).not.toHaveBeenCalled();
        expect(global.strapi.log.warn).toHaveBeenCalled();
    });
});
