'use strict';

const { authorizeBlockWrite } = require('../../../features/policies/block-content-access');

/* Moderation inside a protopractice: approving posts and post-its, changing container settings,
 * managing meetings and the 360 video. Owners and members, but no group accounts — the frontend
 * offers these controls to the Admin and Member POVs only. Container settings hold the
 * `isEditableSchool*`/`isVisibleSchool*` flags, so a group that could write them would unlock
 * containers for itself.
 *
 * Everything else about the rule is shared with `can-edit-block-content`, see
 * src/features/policies/block-content-access.js.
 */
module.exports = (ctx, config, { strapi }) =>
    authorizeBlockWrite(ctx, strapi, {
        policy: 'can-moderate-block-content',
        allowPupilGroups: false
    });
