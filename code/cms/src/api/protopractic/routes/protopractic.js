'use strict';

/**
 * protopractic router
 *
 * The core routes carry no policies by default, so enabling those permissions for the
 * authenticated role in setupPermissions.js would otherwise let any logged-in user create,
 * change or delete any protopractice.
 *
 * - create: `can-create` — the caller has to administrate what they create, and the schools,
 *   group accounts and members named in the body have to belong to it (see the policy).
 * - update: `is-pp-owner` decides who may write, `can-update` which fields.
 * - delete: `is-pp-owner`.
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::protopractic.protopractic', {
    config: {
        create: {
            policies: ['api::protopractic.can-create']
        },
        update: {
            policies: ['api::protopractic.is-pp-owner', 'api::protopractic.can-update']
        },
        delete: {
            policies: ['api::protopractic.is-pp-owner']
        }
    }
});
