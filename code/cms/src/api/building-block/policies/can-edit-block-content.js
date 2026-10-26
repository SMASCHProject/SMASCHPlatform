'use strict';

const { authorizeBlockWrite } = require('../../../features/policies/block-content-access');

/* Content written by everybody who takes part in a protopractice, group accounts included:
 * answers, post-its, posts, comments, and deleting post-its and posts.
 *
 * The moderation routes (approving, container settings, meetings, 360 video) carry
 * `can-moderate-block-content` instead. The rule behind both is in
 * src/features/policies/block-content-access.js.
 */
module.exports = (ctx, config, { strapi }) =>
    authorizeBlockWrite(ctx, strapi, {
        policy: 'can-edit-block-content',
        allowPupilGroups: true
    });
