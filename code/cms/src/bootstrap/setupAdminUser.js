module.exports = {
    async setupAdminUser({ strapi }) {
        const username = process.env.ADMIN_USER_USERNAME;
        const password = process.env.ADMIN_USER_PASSWORD;
        const firstname = process.env.ADMIN_USER_FIRSTNAME;
        const lastname = process.env.ADMIN_USER_LASTNAME;
        const email = process.env.ADMIN_USER_MAIL;

        // Empty counts as unset: .env.example ships the keys without values, and a copied but
        // unfilled .env must not create a super admin with an empty password.
        if (![username, password, firstname, lastname, email].every((value) => value?.trim())) {
            strapi.log.warn(
                'At least one admin user environment variable is not set or empty. Skipping user creation. If you want to create an admin user, please verify the environment variable section in the README.'
            );
            return;
        }

        // get super admin role
        let adminRole = await strapi.query('admin::role').findOne({
            where: {
                name: 'Super Admin'
            }
        });

        // create if no super admin role exists
        if (!adminRole) {
            strapi.log.info("Creating 'Super Admin Role'...");
            adminRole = await strapi.db.query('admin::role').create({
                data: {
                    name: 'Super Admin',
                    code: 'strapi-super-admin',
                    description:
                        'Super Admins can access and manage all features and settings.(Bootscript)'
                }
            });
        }
        strapi.log.info(`Super Admin role ready (id ${adminRole.id}).`);

        // Look up by email only. This used to match `username: 'admin'` as well, while the user
        // is created with ADMIN_USER_USERNAME — whenever that is not 'admin' the lookup never hit
        // and every boot added another super admin. The email is what Strapi logs admins in with.
        const adminUser = await strapi.db.query('admin::user').findOne({ where: { email } });

        // create if no admin user exists
        if (!adminUser) {
            const params = {
                username,
                password,
                firstname,
                lastname,
                email,
                blocked: false,
                isActive: true,
                roles: [adminRole.id]
            };

            params.password = await strapi.admin.services.auth.hashPassword(params.password);
            const newAdminUser = await strapi.db
                .query('admin::user')
                .create({ data: { ...params } });
            // Only the identifying fields: the query engine returns every column, including
            // the password hash and the registration token.
            strapi.log.info(
                `Created new admin user ${newAdminUser.email} (id ${newAdminUser.id}).`
            );
        } else {
            strapi.log.info(`Admin user ${adminUser.email} already exists.`);
        }
    }
};
