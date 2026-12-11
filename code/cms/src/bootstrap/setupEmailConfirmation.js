'use strict';

module.exports = {
    /**
     * Turns off email confirmation for new accounts, in development only. A local setup has no
     * SMTP server, so the confirmation mail never arrives and a fresh signup could never log in.
     * Production keeps whatever the admin panel says; in development this wins on every boot.
     * Failures are logged and swallowed so the setting can never crash-loop the server.
     */
    async setupEmailConfirmation({ strapi }) {
        if (process.env.NODE_ENV !== 'development') return;

        try {
            const store = strapi.store({
                type: 'plugin',
                name: 'users-permissions',
                key: 'advanced'
            });
            const advanced = await store.get({});

            if (!advanced || advanced.email_confirmation === false) return;

            await store.set({ value: { ...advanced, email_confirmation: false } });
            strapi.log.info('Email confirmation turned off (NODE_ENV=development)');
        } catch (err) {
            strapi.log.error({ err }, 'Could not turn off email confirmation');
        }
    }
};
