'use strict';

/*
 * Drops the `Strapi-Response-Format: v4` request header.
 *
 * With it, the core controllers answer in the v4 shape, every entry nested under `attributes`.
 * The read controllers post-process the flat v5 shape (`toSummary`, `stripTabs`,
 * `stripUsersInResponse`) and find nothing to reduce in the nested one, so the header would turn
 * every read scope off. The frontend never sends it.
 */
module.exports = () => async (ctx, next) => {
    delete ctx.request.headers['strapi-response-format'];
    await next();
};
