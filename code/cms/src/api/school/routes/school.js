'use strict';

/**
 * school router
 *
 * `update` is restricted to members of that school who hold edit rights. The core routes carry
 * no policies by default, so enabling the permission for the authenticated role in
 * setupPermissions.js would otherwise let any logged-in user rewrite any school.
 *
 * `create` and `delete` are not enabled and stay without a policy — whoever enables them has to
 * add the authorisation, since "your own school" cannot be decided for a school that does not
 * exist yet.
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::school.school', {
    config: {
        update: {
            policies: ['api::school.can-edit-school']
        }
    }
});
