const {
    findProtopracticesForMember,
    isProtopracticeOwner
} = require('../../../features/policies/protopractic-checks');
const { isRecordId } = require('../../../features/relations/recordIds');

/* Only owners of the protopractice a group account belongs to may rename or delete it.
 *
 * The route carries the numeric user id of the target account, nothing else. Without this
 * policy the handlers write to (and delete) any `plugin::users-permissions.user` row by id,
 * which is an account takeover for every teacher and admin on the platform.
 *
 * Three conditions have to hold:
 *   1. the target really is a group account - teacher and admin accounts are off limits here,
 *      they only change their own profile (PUT /users/me) or have their rights set by a school
 *      admin (PUT /users/:id/school-edit-rights)
 *   2. the caller owns a protopractice that lists the target in `base.members`
 *   3. that same protopractice lists the target's school in `base.schools`
 *
 * Condition 2 alone was reachable by planting: create or edit a protopractice of your own, put a
 * foreign school's group account into `base.members`, and this policy let you reset its
 * password. `can-create` and `can-update` close the planting step; condition 3 is the second
 * line, and it also covers the rows written before them.
 *
 * Deliberately *not* narrowed to the caller's own school, although that would be tighter: the
 * frontend renders `EditGroupAccountsModal` for both schools of a protopractice, and the create
 * modal already creates the tandem school's group accounts in the name of the tandem teacher.
 * A same-school rule would break that flow. Since `can-create` bounds `base.schools` to the
 * caller's school and its tandems, the reach stays inside the tandem the caller works in.
 *
 * Mirrors the frontend, where the group account modal sits behind
 * `canEditMembers = pov === ProtopracticePOV.Admin` (smasch-fe MemberList).
 */
module.exports = async (ctx, config, { strapi }) => {
    const user = ctx.state.user;
    const targetUserId = ctx.params.id;

    if (!user || !targetUserId) {
        return false;
    }

    const targetUser = await strapi.db.query('plugin::users-permissions.user').findOne({
        select: ['id', 'accountType'],
        where: { id: targetUserId },
        populate: ['school']
    });

    if (!targetUser) {
        return false;
    }

    if (targetUser.accountType !== 'pupils_group') {
        strapi.log.warn(
            `can-manage-group-account: user ${user.id} tried to modify non-group account ${targetUser.id}`
        );
        return false;
    }

    if (!targetUser.school) {
        strapi.log.warn(
            `can-manage-group-account: group account ${targetUser.id} belongs to no school`
        );
        return false;
    }

    const protopractices = await findProtopracticesForMember(targetUser.id);
    const authorized = protopractices.some(
        (protopractice) =>
            isProtopracticeOwner({ protopractice, user }) &&
            (protopractice.base?.schools ?? []).some((school) =>
                isRecordId(school, String(targetUser.school.id))
            )
    );

    if (!authorized) {
        strapi.log.warn(
            `can-manage-group-account: user ${user.id} does not own a protopractice that ` +
                `contains group account ${targetUser.id} and its school ${targetUser.school.id}`
        );
    }

    return authorized;
};
