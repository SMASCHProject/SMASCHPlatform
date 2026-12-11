'use strict';

/**
 * tab controller
 *
 * Read rules:
 *
 * - `find` only returns tabs of protopractices the caller takes part in, plus template tabs
 *   (`findReadableTabIds`); platform admins read all. Pupil groups never get `isTeachersOnly`
 *   tabs, nor the subtabs below one. No user (API token): 403.
 * - `populate` is set here, not by the caller: the registry's paths, which is what the frontend
 *   asks for (`fetchTabs.ts`). The caller's value is ignored.
 * - Every user row in the response (the authors inside the dynamic zone) is reduced to what the
 *   caller may see.
 * - `findOne` is closed: the frontend never calls it, and the check would have to be written
 *   twice.
 */

const { createCoreController } = require('@strapi/strapi').factories;

const {
    findUserForVisibility,
    isPlatformAdmin,
    isPupilGroup
} = require('../../../features/policies/user-visibility');
const { and, findWithScope } = require('../../../features/queries/findWithScope');
const { queryReachesUserFields } = require('../../../features/queries/userFieldQueries');
const { stripUsersInResponse } = require('../../../features/users/stripUsersInResponse');
const { CONTENT_POPULATE } = require('../helpers/getFullPopulatedTab');
const { NOT_TEACHERS_ONLY, findReadableTabIds } = require('../services/readScope');

const TAB_UID = 'api::tab.tab';

module.exports = createCoreController(TAB_UID, () => ({
    async find(ctx) {
        const { user } = ctx.state;

        if (!user) {
            return ctx.forbidden();
        }
        if (queryReachesUserFields(ctx.query, TAB_UID)) {
            return ctx.badRequest('Filtering or sorting by user fields is not allowed');
        }

        const { populate, ...query } = ctx.query;
        ctx.query = { ...query, populate: CONTENT_POPULATE };

        const hideTeachersOnly = isPupilGroup(user);
        const readable = isPlatformAdmin(user)
            ? undefined
            : {
                  documentId: {
                      $in: [...(await findReadableTabIds(user.id, { hideTeachersOnly }))]
                  }
              };
        const scope = and(readable, hideTeachersOnly ? NOT_TEACHERS_ONLY : undefined);

        const { data, meta } = await findWithScope(this, ctx, TAB_UID, scope);

        const viewer = await findUserForVisibility(user.id);
        return { data: await stripUsersInResponse(data, TAB_UID, viewer), meta };
    },

    findOne(ctx) {
        return ctx.forbidden();
    }
}));
