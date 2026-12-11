'use strict';

/**
 * ANDs the given filters, skipping empty ones.
 *
 * @param {...Object|undefined} filters
 * @returns {Object|undefined}
 */
const and = (...filters) => {
    const present = filters.filter(Boolean);
    return present.length > 1 ? { $and: present } : present[0];
};

/**
 * The core `find`, with a server-built scope ANDed to the caller's filters.
 *
 * The scope is added to the sanitized query, never to `ctx.query`: its setter serializes with qs
 * and the getter parses again with `arrayLimit: 100`. An `$in` list of more than 100 ids comes
 * back as an object with the keys `0`, `1`, … that the query sanitizer drops, and an empty list is
 * not serialized at all. Either way the scope was gone and the read unfiltered.
 *
 * Validation and sanitization run on the caller's part only; the scope is trusted and may name
 * any attribute.
 *
 * @param {Object} controller - the core controller (`this` inside `createCoreController`)
 * @param {Object} ctx
 * @param {string} uid
 * @param {Object|undefined} scope - undefined reads unscoped (platform admins)
 * @returns {Promise<{ data: unknown, meta: Object }>}
 */
async function findWithScope(controller, ctx, uid, scope) {
    await controller.validateQuery(ctx);
    const query = await controller.sanitizeQuery(ctx);

    const { results, pagination } = await strapi
        .service(uid)
        .find({ ...query, filters: and(query.filters, scope) });

    const sanitized = await controller.sanitizeOutput(results, ctx);
    return controller.transformResponse(sanitized, { pagination });
}

module.exports = { and, findWithScope };
