const {
    findProtopracticeWithOwners,
    isProtopracticeOwner
} = require('../../../features/policies/protopractic-checks');

/* Only owners of a protopractice can UPDATE or DELETE it.
 *
 * This mirrors the frontend, where the edit menu is rendered behind
 * `userIsPPAdmin(user, protopractice)` (smasch-fe ProtopracticeDetailScreen). Platform admins
 * are deliberately not exempt: they may view a protopractice but not change it.
 *
 * Returning false makes Strapi answer with 403. Throwing here would surface as a 500 instead.
 */
module.exports = async (ctx, config, { strapi }) => {
    const user = ctx.state.user;
    const documentId = ctx.params.id;

    if (!user || !documentId) {
        return false;
    }

    const protopractice = await findProtopracticeWithOwners(documentId);

    if (!protopractice) {
        // Nothing to authorise against - deny rather than fall through to the controller.
        return false;
    }

    const authorized = isProtopracticeOwner({ protopractice, user });

    if (!authorized) {
        strapi.log.warn(
            `is-pp-owner: user ${user.id} is not an owner of protopractice ${documentId}`
        );
    }

    return authorized;
};
