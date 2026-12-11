module.exports = {
    /**
     * Creates the locales the platform ships with and makes German the default.
     *
     * Must run before seedDB: the seed creates every i18n entry with `locale: 'de'`, and a fresh
     * database has only `en`, which Strapi adds on its own. Without this step each seeded entry
     * fails and disappears into the seed's catch branch.
     *
     * Keep in sync with the locales the frontend offers (de/en/pl).
     */
    async setupLocale({ strapi }) {
        const localeService = strapi.service('plugin::i18n.locales');
        const existingCodes = (await localeService.find()).map(({ code }) => code);

        const requiredLocales = [
            { code: 'de', name: 'German (de)' },
            { code: 'en', name: 'English (en)' },
            { code: 'pl', name: 'Polish (pl)' }
        ];

        for (const locale of requiredLocales) {
            if (existingCodes.includes(locale.code)) {
                continue;
            }

            strapi.log.info(`Creating locale ${locale.code}...`);
            // No explicit id: the previous version pinned id 2 and 3, which collide with
            // whatever Strapi has already stored on a database that is not empty.
            await localeService.create(locale);
        }

        await localeService.setDefaultLocale({ code: 'de' });
    }
};
