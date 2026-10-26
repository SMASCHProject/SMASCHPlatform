const { errors } = require('@strapi/utils');

const {
    createProtopractice
} = require('../../../../src/api/protopractic/services/createProtopractice');

/**
 * The protopractice creation adds its group accounts one by one before copying the template. A
 * taken name used to fail in the middle of that loop, leaving the earlier accounts created
 * without a protopractice.
 */
describe('createProtopractice: taken group-account names', () => {
    afterEach(() => {
        delete global.strapi;
    });

    it('rejects with USERNAME_TAKEN before creating any account', async () => {
        const add = jest.fn();
        const roleFindOne = jest.fn();
        global.strapi = {
            db: {
                query: jest.fn().mockReturnValue({
                    findMany: jest.fn().mockResolvedValue([{ username: 'Klasse 2' }])
                })
            },
            query: jest.fn().mockReturnValue({ findOne: roleFindOne }),
            plugin: jest.fn().mockReturnValue({ service: jest.fn().mockReturnValue({ add }) }),
            documents: jest.fn().mockReturnValue({
                findOne: jest.fn().mockResolvedValue({ documentId: 'tpl-1' })
            }),
            log: { info: jest.fn(), error: jest.fn() }
        };

        const pending = createProtopractice({
            base: { title: 'PP', members: { set: [] } },
            groupAccounts: [
                { groupname: 'Klasse 1', password: 'pw' },
                { groupname: 'Klasse 2', password: 'pw' }
            ],
            template: 'tpl-1'
        });

        await expect(pending).rejects.toBeInstanceOf(errors.ValidationError);
        await expect(pending).rejects.toMatchObject({
            message: 'USERNAME_TAKEN',
            details: { usernames: ['Klasse 2'] }
        });
        expect(add).not.toHaveBeenCalled();
        expect(roleFindOne).not.toHaveBeenCalled();
    });
});
