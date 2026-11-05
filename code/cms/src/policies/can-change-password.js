'use strict';

const { isPupilGroup } = require('../features/policies/user-visibility');

/* Guards stock `POST /auth/change-password` (attached in the users-permissions extension).
 *
 * A group account shares one password among a whole pupil group. Only an owner of its
 * protopractice sets it (`PUT /group-account/:id`, `can-manage-group-account`); a pupil changing it
 * would lock the rest of the group out. The frontend offers group accounts no password form.
 */
module.exports = (ctx, config, { strapi }) => {
    const caller = ctx.state.user;

    // No user means an API-token request.
    if (!caller) {
        return false;
    }

    if (isPupilGroup(caller)) {
        strapi.log.warn(
            `can-change-password: group account ${caller.id} tried to change its password`
        );
        return false;
    }

    return true;
};
