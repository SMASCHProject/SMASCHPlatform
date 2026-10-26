const { setupLocale } = require('../../../src/bootstrap/setupLocale');

/**
 * Stands in for `plugin::i18n.locales`. `find` reports what the database already has, so each
 * test states its starting point as a list of codes.
 */
const runSetup = async (existingCodes = []) => {
    const create = jest.fn();
    const setDefaultLocale = jest.fn();
    const localeService = {
        find: jest.fn().mockResolvedValue(existingCodes.map((code) => ({ code }))),
        create,
        setDefaultLocale
    };

    const strapi = {
        service: jest.fn().mockReturnValue(localeService),
        log: { info: jest.fn() }
    };

    await setupLocale({ strapi });

    return {
        strapi,
        create,
        setDefaultLocale,
        createdCodes: create.mock.calls.map(([locale]) => locale.code)
    };
};

describe('setupLocale', () => {
    // de/en/pl mirrors ../smasch-fe/src/dictionaries -- de.ts, en.ts, pl.ts.
    it('creates the locales the platform ships with', async () => {
        const { createdCodes } = await runSetup();

        expect(createdCodes).toEqual(['de', 'en', 'pl']);
    });

    // The previous version tested `includes('e')` instead of `includes('en')`, so it considered
    // English missing every time and tried to create it again on an existing database.
    it('skips locales that already exist', async () => {
        const { createdCodes } = await runSetup(['en']);

        expect(createdCodes).toEqual(['de', 'pl']);
    });

    it('creates nothing when every locale is present', async () => {
        const { create } = await runSetup(['de', 'en', 'pl']);

        expect(create).not.toHaveBeenCalled();
    });

    // The previous version pinned `id: 2` and `id: 3`, which collide with whatever a non-empty
    // database has already stored.
    it('never pins an explicit id', async () => {
        const { create } = await runSetup();

        for (const [locale] of create.mock.calls) {
            expect(locale).not.toHaveProperty('id');
            expect(Object.keys(locale).sort()).toEqual(['code', 'name']);
        }
    });

    // seedDB writes its entries with `locale: 'de'`, and the frontend's defaultLocale is 'de'.
    it('makes German the default', async () => {
        const { setDefaultLocale } = await runSetup(['de', 'en', 'pl']);

        expect(setDefaultLocale).toHaveBeenCalledWith({ code: 'de' });
    });

    it('reads the locales through the i18n plugin service', async () => {
        const { strapi } = await runSetup();

        expect(strapi.service).toHaveBeenCalledWith('plugin::i18n.locales');
    });
});
