const { errors } = require('@strapi/utils');

const {
    resolveRecoveryEmails
} = require('../../../../src/api/protopractic/services/createProtopractice');

const CALLER = { id: 1, email: 'creator@example.org' };
const TANDEM_OWNER = { id: 2, email: 'tandem@example.org' };

const OWN_SCHOOL = { id: 10, documentId: 'own-school' };
const TANDEM_SCHOOL = { id: 11, documentId: 'tandem-school' };

const accountOf = (school) => ({
    groupname: 'Klasse',
    password: 'pw',
    school: { set: [String(school.id)] }
});

/**
 * A group account's email is where its password recovery goes. It used to be `teacherEmail` from
 * the body, which let the creator point an account of either school at any address.
 */
describe('createProtopractice: recovery emails of new group accounts', () => {
    let findMany;

    beforeEach(() => {
        findMany = jest.fn().mockResolvedValue([
            // Deliberately not in the order of `base.owners`.
            { ...TANDEM_OWNER, school: TANDEM_SCHOOL },
            { ...CALLER, school: OWN_SCHOOL }
        ]);
        global.strapi = { db: { query: jest.fn().mockReturnValue({ findMany }) } };
    });

    afterEach(() => {
        delete global.strapi;
    });

    it('gives each account the email of the owner from its school', async () => {
        const emails = await resolveRecoveryEmails({
            owners: { set: ['1', '2'] },
            groupAccounts: [accountOf(OWN_SCHOOL), accountOf(TANDEM_SCHOOL)],
            caller: CALLER
        });

        expect(emails).toEqual([CALLER.email, TANDEM_OWNER.email]);
        expect(findMany.mock.calls[0][0].select).toContain('email');
    });

    it('ignores a teacherEmail in the body', async () => {
        const emails = await resolveRecoveryEmails({
            owners: { set: ['1', '2'] },
            groupAccounts: [{ ...accountOf(TANDEM_SCHOOL), teacherEmail: 'attacker@example.org' }],
            caller: CALLER
        });

        expect(emails).toEqual([TANDEM_OWNER.email]);
    });

    it('falls back to the caller when no owner belongs to the school', async () => {
        findMany.mockResolvedValue([{ ...CALLER, school: OWN_SCHOOL }]);

        const emails = await resolveRecoveryEmails({
            owners: { set: ['1'] },
            groupAccounts: [accountOf(TANDEM_SCHOOL)],
            caller: CALLER
        });

        expect(emails).toEqual([CALLER.email]);
    });

    it('rejects a caller without email', async () => {
        await expect(
            resolveRecoveryEmails({
                owners: { set: ['1'] },
                groupAccounts: [accountOf(OWN_SCHOOL)],
                caller: { id: 1 }
            })
        ).rejects.toBeInstanceOf(errors.ValidationError);
    });
});
