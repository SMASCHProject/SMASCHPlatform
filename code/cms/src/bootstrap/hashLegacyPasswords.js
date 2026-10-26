'use strict';

// Matches a bcrypt hash ($2a$/$2b$/$2y$ + cost + salt). Anything else sitting in a
// password column got there past the hashing layer and is plain text. Checking the
// length alone would be unreliable -- a 60 character password is perfectly possible.
const BCRYPT_PATTERN = /^\$2[aby]\$\d{2}\$/;

module.exports = {
    /**
     * Repairs user rows whose password was stored unhashed.
     *
     * Group accounts used to be created through the query engine, which bypasses the
     * Document Service and therefore the password hashing in
     * `document-service/attributes/transforms.js`. Those accounts could never log in:
     * bcrypt compared the submitted password against plain text. The creation paths are
     * fixed; this repairs the rows written before that.
     *
     * Users keep the password they already know -- the stored value is hashed, not replaced.
     *
     * Idempotent: once every password is a bcrypt hash, this costs a single select.
     */
    async hashLegacyPasswords({ strapi }) {
        const users = await strapi.db.query('plugin::users-permissions.user').findMany({
            select: ['id', 'password']
        });

        const unhashed = users.filter(
            ({ password }) =>
                typeof password === 'string' &&
                password.length > 0 &&
                !BCRYPT_PATTERN.test(password)
        );

        if (unhashed.length === 0) {
            return;
        }

        const userService = strapi.plugin('users-permissions').service('user');

        for (const { id, password } of unhashed) {
            const { password: hashed } = await userService.ensureHashedPasswords({ password });

            // Deliberately the query engine here: the value is already hashed and the
            // Document Service would hash it a second time, locking the account out.
            await strapi.db.query('plugin::users-permissions.user').update({
                where: { id },
                data: { password: hashed }
            });
        }

        // Count only -- no identifiers, no secrets. Enough to verify the run happened.
        strapi.log.info(`Hashed ${unhashed.length} legacy user password(s).`);
    }
};
