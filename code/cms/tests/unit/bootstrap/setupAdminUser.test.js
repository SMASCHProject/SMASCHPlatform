const { setupAdminUser } = require('../../../src/bootstrap/setupAdminUser');

const ENV = {
    ADMIN_USER_USERNAME: 'MAlb',
    ADMIN_USER_PASSWORD: 'secret',
    ADMIN_USER_FIRSTNAME: 'Ada',
    ADMIN_USER_LASTNAME: 'Lovelace',
    ADMIN_USER_MAIL: 'admin@example.org'
};

const mockStrapi = ({ existingUser = null } = {}) => {
    const userFindOne = jest.fn().mockResolvedValue(existingUser);
    const userCreate = jest.fn(({ data }) => Promise.resolve({ id: 1, ...data }));
    const roleFindOne = jest.fn().mockResolvedValue({ id: 5 });

    const query = jest.fn((uid) =>
        uid === 'admin::user'
            ? { findOne: userFindOne, create: userCreate }
            : { findOne: roleFindOne, create: jest.fn() }
    );

    const strapi = {
        query,
        db: { query },
        admin: { services: { auth: { hashPassword: jest.fn().mockResolvedValue('hashed') } } },
        log: { info: jest.fn(), warn: jest.fn() }
    };

    return { strapi, userFindOne, userCreate };
};

describe('setupAdminUser', () => {
    const originalEnv = process.env;

    beforeEach(() => {
        process.env = { ...originalEnv, ...ENV };
    });

    afterEach(() => {
        process.env = originalEnv;
        jest.clearAllMocks();
    });

    // The lookup used to also match `username: 'admin'`, which never hit for any other
    // ADMIN_USER_USERNAME — every boot added another super admin.
    it('does not create a second admin when one with the configured email exists', async () => {
        const { strapi, userFindOne, userCreate } = mockStrapi({
            existingUser: { id: 1, username: 'MAlb', email: ENV.ADMIN_USER_MAIL }
        });

        await setupAdminUser({ strapi });

        expect(userFindOne).toHaveBeenCalledWith({ where: { email: ENV.ADMIN_USER_MAIL } });
        expect(userCreate).not.toHaveBeenCalled();
    });

    it('creates the admin with a hashed password when none exists', async () => {
        const { strapi, userCreate } = mockStrapi();

        await setupAdminUser({ strapi });

        expect(userCreate).toHaveBeenCalledWith({
            data: expect.objectContaining({
                username: 'MAlb',
                email: ENV.ADMIN_USER_MAIL,
                password: 'hashed',
                roles: [5]
            })
        });
    });
});
