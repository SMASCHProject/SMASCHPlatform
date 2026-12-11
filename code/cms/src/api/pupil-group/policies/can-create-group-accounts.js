const {
    findProtopracticeWithRelations,
    isProtopracticeOwner
} = require('../../../features/policies/protopractic-checks');
const { readRelationReplacement } = require('../../../features/relations/readRelationReplacement');

/* Only owners of the target protopractice may create group accounts for it, and only for the
 * schools taking part in it.
 *
 * Unlike the update and delete routes this one gets the protopractice straight from the body,
 * so no reverse lookup is needed. Without the check any authenticated user could create
 * `plugin::users-permissions.user` rows with a school and password of their choosing.
 *
 * The school comes from the body (`EditGroupAccountsModal` sends the school whose list is being
 * edited, which is school 1 *or* school 2 of the protopractice), so it cannot simply be replaced
 * with the caller's own school server-side without breaking the tandem half of that modal. It is
 * checked against `base.schools` instead — bounded at creation time by `can-create` to the
 * caller's school and its tandems. A free school would let an owner create members inside any
 * school, which is read access to that school's profile.
 */
module.exports = async (ctx, config, { strapi }) => {
    const user = ctx.state.user;
    const { protopracticeId, groupAccounts } = ctx.request.body ?? {};

    if (!user || !protopracticeId) {
        return false;
    }

    const protopractice = await findProtopracticeWithRelations(protopracticeId);

    if (!protopractice) {
        return false;
    }

    if (!isProtopracticeOwner({ protopractice, user })) {
        strapi.log.warn(
            `can-create-group-accounts: user ${user.id} is not an owner of protopractice ${protopracticeId}`
        );
        return false;
    }

    const schools = protopractice.base?.schools ?? [];
    const schoolIds = schools.flatMap((school) =>
        [school?.id, school?.documentId].filter((id) => id !== null && id !== undefined).map(String)
    );

    const accountWithForeignSchool = (Array.isArray(groupAccounts) ? groupAccounts : []).find(
        (groupAccount) => {
            const ids = readRelationReplacement(groupAccount?.school);
            return !ids || ids.length !== 1 || !schoolIds.includes(ids[0]);
        }
    );

    if (accountWithForeignSchool !== undefined) {
        strapi.log.warn(
            `can-create-group-accounts: user ${user.id} tried to create a group account for a ` +
                `school that does not take part in protopractice ${protopracticeId}`
        );
        return false;
    }

    return true;
};
