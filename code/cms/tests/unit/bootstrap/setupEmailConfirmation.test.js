const { setupEmailConfirmation } = require('../../../src/bootstrap/setupEmailConfirmation');

const runSetup = async ({ nodeEnv, advanced, getError }) => {
    const store = {
        get: getError
            ? jest.fn().mockRejectedValue(getError)
            : jest.fn().mockResolvedValue(advanced),
        set: jest.fn()
    };
    const strapi = {
        store: jest.fn().mockReturnValue(store),
        log: { info: jest.fn(), error: jest.fn() }
    };

    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = nodeEnv;
    try {
        await setupEmailConfirmation({ strapi });
    } finally {
        process.env.NODE_ENV = originalEnv;
    }

    return { store, strapi };
};

describe('setupEmailConfirmation', () => {
    it('turns confirmation off in development and keeps the other settings', async () => {
        const { store } = await runSetup({
            nodeEnv: 'development',
            advanced: { email_confirmation: true, allow_register: true }
        });

        expect(store.set).toHaveBeenCalledWith({
            value: { email_confirmation: false, allow_register: true }
        });
    });

    it('leaves production alone', async () => {
        const { store } = await runSetup({
            nodeEnv: 'production',
            advanced: { email_confirmation: true }
        });

        expect(store.get).not.toHaveBeenCalled();
        expect(store.set).not.toHaveBeenCalled();
    });

    it('writes nothing when confirmation is already off', async () => {
        const { store } = await runSetup({
            nodeEnv: 'development',
            advanced: { email_confirmation: false }
        });

        expect(store.set).not.toHaveBeenCalled();
    });

    it('logs instead of failing the boot', async () => {
        const { strapi } = await runSetup({
            nodeEnv: 'development',
            getError: new Error('db down')
        });

        expect(strapi.log.error).toHaveBeenCalled();
    });
});
