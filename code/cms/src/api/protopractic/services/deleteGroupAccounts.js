const { findProtopracticesForMember } = require('../../../features/policies/protopractic-checks');
const { isRecordId } = require('../../../features/relations/recordIds');

/* Deletes the group accounts that were created for the protopractice being deleted.
 *
 * A group account has no relation to its protopractice — `base.members` is the only link — so
 * "belongs to this protopractice" can only be decided from that list. That list used to be taken
 * at face value: every `pupils_group` member was deleted, including accounts an owner had pulled
 * in from elsewhere. `can-create` and `can-update` now keep foreign group accounts out of
 * `base.members` in the first place; this is the second line, for the rows that predate them.
 *
 * Two conditions have to hold, both logged when they do not:
 *   1. the account belongs to one of the schools taking part in this protopractice
 *   2. no other protopractice lists it as a member — a shared account stays alive with the one
 *      that is left
 *
 * Deliberately not narrowed to the caller's own school: the protopractice's group accounts of
 * *both* schools are created by whoever owns it (the create modal creates the tandem school's
 * accounts too, `EditGroupAccountsModal` is rendered for both schools), so deleting only the
 * caller's half would leave the other half behind as orphans.
 */
async function deleteGroupAccounts(ctx) {
    const documentId = ctx.params.id;
    const protopractice = await strapi.documents('api::protopractic.protopractic').findOne({
        documentId,
        populate: ['base', 'base.members', 'base.members.school', 'base.schools']
    });

    if (!protopractice?.base) {
        strapi.log.warn(
            `deleteGroupAccounts: protopractice ${documentId} has no base, nothing to clean up`
        );
        return;
    }

    const members = protopractice.base.members ?? [];
    const schools = protopractice.base.schools ?? [];
    const groupAccounts = members.filter((member) => member?.accountType === 'pupils_group');

    for (const groupAccount of groupAccounts) {
        const belongsToParticipatingSchool = Boolean(
            groupAccount.school &&
            schools.some((school) => isRecordId(school, String(groupAccount.school.id)))
        );

        if (!belongsToParticipatingSchool) {
            strapi.log.warn(
                `deleteGroupAccounts: keeping group account ${groupAccount.id}, it belongs to ` +
                    `school ${groupAccount.school?.id ?? 'none'}, which does not take part in ` +
                    `protopractice ${documentId}`
            );
            continue;
        }

        const otherProtopractices = (await findProtopracticesForMember(groupAccount.id)).filter(
            (other) => other.documentId !== documentId
        );

        if (otherProtopractices.length > 0) {
            strapi.log.warn(
                `deleteGroupAccounts: keeping group account ${groupAccount.id}, it is still a ` +
                    `member of ${otherProtopractices.map(({ documentId: id }) => id).join(', ')}`
            );
            continue;
        }

        await strapi.query('plugin::users-permissions.user').delete({
            where: { id: groupAccount.id }
        });
    }
}

module.exports = { deleteGroupAccounts };
