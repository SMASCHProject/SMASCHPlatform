'use strict';

const { findUserSchool } = require('../features/policies/user-lookups');

const USER_UID = 'plugin::users-permissions.user';
const ADMIN = 'admin';

/* Guards `PUT /users/:id/school-edit-rights` (MemberSection in the frontend).
 *
 *   1. the caller is `admin` of their school
 *   2. the target is a teacher of that same school; group accounts and platform admins carry no
 *      rights to manage
 *   3. the last admin of a school cannot be demoted, so the school never ends up unmanageable;
 *      only admins who can log in count, a blocked or unconfirmed one manages nothing
 *
 * Self-demotion is allowed as long as another admin remains, as the frontend offers it. The body
 * shape is checked by the controller (400); this policy only decides who may.
 */
module.exports = async (ctx, config, { strapi }) => {
    const caller = ctx.state.user;
    const targetId = ctx.params.id;

    // No user means an API-token request.
    if (!caller || !targetId) {
        return false;
    }

    if (caller.schoolEditRights !== ADMIN) {
        strapi.log.warn(
            `can-set-school-edit-rights: user ${caller.id} is no school admin and tried to change the rights of user ${targetId}`
        );
        return false;
    }

    const [callerSchool, target] = await Promise.all([
        findUserSchool(caller.id),
        strapi.db.query(USER_UID).findOne({
            select: ['id', 'accountType', 'schoolEditRights'],
            where: { id: targetId },
            populate: ['school']
        })
    ]);

    if (!callerSchool || !target?.school || target.school.id !== callerSchool.id) {
        strapi.log.warn(
            `can-set-school-edit-rights: user ${caller.id} tried to change the rights of user ${targetId} outside their school`
        );
        return false;
    }

    if (target.accountType !== 'teacher') {
        strapi.log.warn(
            `can-set-school-edit-rights: user ${caller.id} tried to change the rights of ${target.accountType} account ${targetId}`
        );
        return false;
    }

    const isDemotingAdmin =
        target.schoolEditRights === ADMIN && ctx.request.body?.schoolEditRights !== ADMIN;

    if (isDemotingAdmin) {
        // Counting the others rather than all admins keeps a blocked target demotable. `blocked`
        // may be NULL on old rows, which Strapi's login treats as not blocked.
        const remainingAdmins = await strapi.db.query(USER_UID).count({
            where: {
                id: { $ne: target.id },
                school: { id: callerSchool.id },
                schoolEditRights: ADMIN,
                confirmed: true,
                $or: [{ blocked: false }, { blocked: { $null: true } }]
            }
        });

        if (remainingAdmins === 0) {
            strapi.log.warn(
                `can-set-school-edit-rights: user ${caller.id} tried to demote the last admin of school ${callerSchool.id}`
            );
            return false;
        }
    }

    return true;
};
