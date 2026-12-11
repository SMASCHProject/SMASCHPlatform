
// Checks around protopractice membership, mirroring the rules the frontend applies:
// owners are the protopractice admins (getProtopracticePOV -> Admin), members may work in it.
// Kept in one place so the policies below and any future ones agree on the definition.

/**
 * Checks whether a user is an owner (= admin) of the given protopractice.
 *
 * @param {Object} params
 * @param {Object} params.protopractice - a protopractice with `base.owners` populated
 * @param {Object} params.user - the user to check, as found on `ctx.state.user`
 * @returns {boolean}
 */
function isProtopracticeOwner({ protopractice, user }) {
    if (!user?.id) {
        return false;
    }
    return Boolean(protopractice?.base?.owners?.some((owner) => owner?.id === user.id));
}

/**
 * Loads the protopractice for the given documentId with just the relations the checks need.
 *
 * @param {string} documentId
 * @returns {Promise<Object|null>}
 */
function findProtopracticeWithOwners(documentId) {
    if (!documentId) {
        return Promise.resolve(null);
    }
    return strapi.documents('api::protopractic.protopractic').findOne({
        documentId,
        populate: ['base', 'base.owners']
    });
}

/**
 * Checks whether a user takes part in the given protopractice at all — as an owner or as a
 * member. This is the rule for *content*, not for administration: the frontend lets both write
 * (`getUserContainerPermissions` allows Admin and Member), and group accounts are members. An
 * owner-only check would lock pupil groups out of the boards.
 *
 * Deliberately no exemption for platform admins: the frontend gives them `GuestSuperAdmin`,
 * which is read-only.
 *
 * @param {Object} params
 * @param {Object} params.protopractice - with `base.owners` and `base.members` populated
 * @param {Object} params.user - as found on `ctx.state.user`
 * @returns {boolean}
 */
function isProtopracticeParticipant({ protopractice, user }) {
    if (!user?.id) {
        return false;
    }
    const base = protopractice?.base;
    const takesPart = (people) => Boolean(people?.some((person) => person?.id === user.id));

    return takesPart(base?.owners) || takesPart(base?.members);
}

/**
 * Finds the protopractice a tab belongs to — the link the data model does not offer directly.
 *
 * `tab` has no back-reference to its protopractice, and a tab can sit one level deeper as a
 * subtab, so both directions are searched at once. Verified against live data: a main tab and a
 * subtab both resolve to their protopractice, and a tab belonging to a pp-template resolves to
 * none — which is what we want, template content is read-only in the frontend.
 *
 * @param {string} tabDocumentId
 * @returns {Promise<Object|null>} the protopractice with `base.owners` and `base.members`
 */
async function findProtopracticeForTab(tabDocumentId) {
    if (!tabDocumentId) {
        return null;
    }
    const protopractices = await strapi.documents('api::protopractic.protopractic').findMany({
        filters: {
            $or: [
                { tabs: { documentId: tabDocumentId } },
                { tabs: { subtabs: { documentId: tabDocumentId } } }
            ]
        },
        populate: ['base', 'base.owners', 'base.members']
    });

    // `protopractic.tabs` is unidirectional, so nothing in the data model stops the same tab from
    // hanging under two protopractices. Answering with the first match would authorise the
    // caller against a protopractice that may not be the one the content really belongs to, so an
    // ambiguous tab is treated as unauthorisable: the callers deny on `null`.
    if (protopractices.length > 1) {
        strapi.log.error(
            `findProtopracticeForTab: tab ${tabDocumentId} belongs to ${protopractices.length} ` +
                `protopractices (${protopractices.map(({ documentId }) => documentId).join(', ')})`
        );
        return null;
    }

    return protopractices[0] ?? null;
}

/**
 * Finds the protopractices a user takes part in, i.e. those listing them in `base.members`.
 * Group accounts have no relation to their protopractice; `createAccounts` only adds them to
 * `base.members`, so this reverse lookup is the only link that exists.
 *
 * @param {number} memberId - numeric user id
 * @returns {Promise<Array<Object>>}
 */
function findProtopracticesForMember(memberId) {
    if (!memberId) {
        return Promise.resolve([]);
    }
    return strapi.documents('api::protopractic.protopractic').findMany({
        filters: { base: { members: { id: memberId } } },
        populate: ['base', 'base.owners', 'base.schools']
    });
}

/**
 * Loads a protopractice with every relation the write rules reason about.
 *
 * @param {string} documentId
 * @returns {Promise<Object|null>}
 */
function findProtopracticeWithRelations(documentId) {
    if (!documentId) {
        return Promise.resolve(null);
    }
    return strapi.documents('api::protopractic.protopractic').findOne({
        documentId,
        populate: ['base', 'base.owners', 'base.members', 'base.members.school', 'base.schools']
    });
}

module.exports = {
    isProtopracticeOwner,
    isProtopracticeParticipant,
    findProtopracticeWithOwners,
    findProtopracticeWithRelations,
    findProtopracticeForTab,
    findProtopracticesForMember
};
