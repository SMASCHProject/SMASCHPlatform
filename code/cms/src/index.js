'use strict';

const { hashLegacyPasswords } = require('./bootstrap/hashLegacyPasswords.js');
const { seedDB } = require('./bootstrap/seedDB');
const { setupAdminUser } = require('./bootstrap/setupAdminUser.js');
const { setupEmailConfirmation } = require('./bootstrap/setupEmailConfirmation.js');
const { setupEmailTemplates } = require('./bootstrap/setupEmailTemplates.js');
const {
    setupProfilePicturesFolder,
    setupSchoolPicturesFolder,
    setupPPImageFolder
} = require('./bootstrap/setupFolders.js');
const { setupLocale } = require('./bootstrap/setupLocale.js');
const { bootstrapPermissions } = require('./bootstrap/setupPermissions.js');
const { commentsLifecycles } = require('./features/comments/commentsLifecycles.js');
const { usersLifecycles } = require('./features/users/usersLifecycles.js');
const { renameProtopracticeFolders } = require('./migrations/renameProtopracticeFolders.js');

module.exports = {
    /**
     * An asynchronous register function that runs before
     * your application is initialized.
     *
     * This gives you an opportunity to extend code.
     */
    register({ strapi }) {
        // Admin-only routes. They must be registered here, NOT under src/api/*/routes/: Strapi
        // forces every api route file to `content-api` (register-routes.js registerAPIRoutes),
        // which would make the admin RBAC inert and expose the write under /api to any logged-in
        // frontend user. Registering via the admin route manager gives route.info.type ===
        // 'admin', so the admin auth strategy and `admin::*` policies actually apply. Mounts
        // root-relative (admin api prefix is '').
        strapi.server.routes({
            type: 'admin',
            routes: [
                // Copies a template, its tabs and subtabs into a new locale. Called with an
                // admin-panel token; templates are read-only in the frontend
                // (ProtopracticePOV.Preview).
                {
                    method: 'POST',
                    path: '/pp-template/newLocale',
                    handler: 'api::pp-template.pp-template.newLocale',
                    config: {
                        policies: [
                            'admin::isAuthenticatedAdmin',
                            {
                                name: 'admin::hasPermissions',
                                // Subject-bound like the route below. It creates template and
                                // tab rows, so it needs `create` on both.
                                config: {
                                    actions: [
                                        [
                                            'plugin::content-manager.explorer.create',
                                            'api::pp-template.pp-template'
                                        ],
                                        ['plugin::content-manager.explorer.create', 'api::tab.tab']
                                    ]
                                }
                            }
                        ]
                    }
                },
                // Backs the "copy tab structure to locales" content-manager action.
                {
                    method: 'POST',
                    path: '/tab-copy/to-locales',
                    handler: 'api::tab.tab-copy.copyToLocales',
                    config: {
                        policies: [
                            'admin::isAuthenticatedAdmin',
                            {
                                name: 'admin::hasPermissions',
                                // Content-manager permissions are subject-bound: `can(action)`
                                // without the content-type uid is false even for a super admin, so
                                // the action must carry `api::tab.tab` as its subject ([action,
                                // subject] -> { action, subject } in the policy).
                                config: {
                                    actions: [
                                        ['plugin::content-manager.explorer.update', 'api::tab.tab']
                                    ]
                                }
                            }
                        ]
                    }
                }
            ]
        });
    },

    /**
     * An asynchronous bootstrap function that runs before
     * your application gets started.
     *
     * This gives you an opportunity to set up your data model,
     * run jobs, or perform some special logic.
     */
    async bootstrap({ strapi }) {
        // Before seedDB: the seed writes its entries with `locale: 'de'`, which a fresh
        // database does not have yet.
        await setupLocale({ strapi });
        await setupAdminUser({ strapi });
        await seedDB({ strapi });
        // After every task that may create users, so seeded rows are covered too.
        await hashLegacyPasswords({ strapi });
        await setupProfilePicturesFolder({ strapi });
        await setupSchoolPicturesFolder({ strapi });
        await setupPPImageFolder({ strapi });
        await commentsLifecycles({ strapi });
        await usersLifecycles({ strapi });
        await bootstrapPermissions({ strapi });
        // After the users-permissions plugin has seeded its default email store; only overwrites
        // templates still on the Strapi default, so it is safe to run on every boot.
        await setupEmailTemplates({ strapi });
        await setupEmailConfirmation({ strapi });
        // Renames `protopracticesImages/<title>` folders to `<pp documentId>` (see the file for
        // why). Idempotent, so it runs on every boot; after `setupPPImageFolder` because it needs
        // the root folder. A failure is logged and swallowed so it can never crash-loop the server.
        try {
            await renameProtopracticeFolders({ strapi });
        } catch (err) {
            strapi.log.error(
                { err },
                'protopractice folder rename failed (server start continues)'
            );
        }
    }
};
