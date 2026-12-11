'use strict';

/**
 * school controller
 *
 * Read rules (`services/readScope.js`):
 *
 * - Teachers read their own school, visible tandem schools and public schools; platform admins
 *   all; pupil groups only their own. A hidden school answers 404 on `findOne`.
 * - An API token (the signup page, no session) only gets `find`, reduced to the names.
 * - `populate` is reduced to the frontend's paths, `filters`/`sort` may not name a user column
 *   other than the id, and the populated members are reduced to what the caller may see.
 * - `update` ignores the query string: the stock handler would populate and filter whatever it
 *   names, past the allowlist and the member reduction above. The frontend sends none.
 *
 * Nested schools (the own school's `tandemSchools`, a protopractice's `base.schools`) are not
 * scoped: the tandem relation implies knowing the partner, and they only carry scalar fields.
 */

const { createCoreController } = require('@strapi/strapi').factories;

const { findUserForVisibility } = require('../../../features/policies/user-visibility');
const { findWithScope } = require('../../../features/queries/findWithScope');
const { allowlistPopulate } = require('../../../features/queries/populateAllowlist');
const { queryReachesUserFields } = require('../../../features/queries/userFieldQueries');
const { stripUsersInResponse } = require('../../../features/users/stripUsersInResponse');
const { SCHOOL_POPULATE, SIGNUP_FIELDS, visibleSchoolsFilter } = require('../services/readScope');

const SCHOOL_UID = 'api::school.school';

// The name of Strapi's content API token strategy (`@strapi/admin`, strategies/content-api-token).
// It used to be `api-token`; comparing against that let no token through, and the signup dropdown
// stayed empty.
const API_TOKEN_STRATEGY = 'content-api-token';

const isApiToken = (ctx) => ctx.state.auth?.strategy?.name === API_TOKEN_STRATEGY;

/**
 * Shared hardening of both reads for a logged-in caller. Answers the request itself and returns
 * null when it has to be refused; otherwise the loaded viewer.
 */
async function prepareRead(ctx) {
    if (queryReachesUserFields(ctx.query, SCHOOL_UID)) {
        ctx.badRequest('Filtering or sorting by user fields is not allowed');
        return null;
    }

    const { populate, ...query } = ctx.query;
    const allowed = allowlistPopulate(populate, SCHOOL_POPULATE);
    ctx.query = allowed ? { ...query, populate: allowed } : query;

    const viewer = await findUserForVisibility(ctx.state.user.id);
    if (!viewer) {
        ctx.forbidden();
    }
    return viewer;
}

module.exports = createCoreController(SCHOOL_UID, () => ({
    async find(ctx) {
        if (!ctx.state.user) {
            if (!isApiToken(ctx)) {
                return ctx.forbidden();
            }
            // Only the signup dropdown reads schools without a session.
            const { pagination } = ctx.query;
            ctx.query = { fields: SIGNUP_FIELDS, ...(pagination ? { pagination } : {}) };
            return super.find(ctx);
        }

        const viewer = await prepareRead(ctx);
        if (!viewer) {
            return undefined;
        }

        const { data, meta } = await findWithScope(
            this,
            ctx,
            SCHOOL_UID,
            visibleSchoolsFilter(viewer)
        );

        return { data: await stripUsersInResponse(data, SCHOOL_UID, viewer), meta };
    },

    async findOne(ctx) {
        if (!ctx.state.user) {
            return ctx.forbidden();
        }

        const viewer = await prepareRead(ctx);
        if (!viewer) {
            return undefined;
        }

        // 404 rather than 403: the answer must not confirm that a hidden school exists.
        const scope = visibleSchoolsFilter(viewer);
        if (scope) {
            const visible = await strapi.documents(SCHOOL_UID).findFirst({
                filters: { $and: [{ documentId: ctx.params.id }, scope] },
                fields: ['documentId']
            });
            if (!visible) {
                return ctx.notFound();
            }
        }

        const { data, meta } = await super.findOne(ctx);
        if (!data) {
            return ctx.notFound();
        }

        return { data: await stripUsersInResponse(data, SCHOOL_UID, viewer), meta };
    },

    update(ctx) {
        ctx.query = {};
        return super.update(ctx);
    }
}));
