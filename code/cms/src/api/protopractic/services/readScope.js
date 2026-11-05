const PROTOPRACTICE_UID = 'api::protopractic.protopractic';

/**
 * Every path the frontend populates on a protopractice (`fetchProtopractices.ts`, the `Full` and
 * `Basic` variants, and `base.members.school` from the member list's refresh in `usePPMembers`).
 * Anything else is dropped before the core controller runs.
 */
const PROTOPRACTICE_POPULATE = [
    'base',
    'base.owners',
    'base.members',
    'base.members.school',
    'base.schools',
    'base.schools.members',
    'template',
    'tabs',
    'tabs.subtabs',
    'tabs.localizations',
    'tabs.localizations.subtabs',
    'tabs.subtabs.localizations'
];

/**
 * Filter for the protopractices a user takes part in, as owner or member.
 *
 * @param {number} userId
 * @returns {Object}
 */
const participantFilter = (userId) => ({
    $or: [{ base: { owners: { id: userId } } }, { base: { members: { id: userId } } }]
});

/**
 * Of the given protopractices, the documentIds the user takes part in.
 *
 * @param {Array<string>} documentIds
 * @param {number} userId
 * @returns {Promise<Set<string>>}
 */
async function findParticipatingDocumentIds(documentIds, userId) {
    if (documentIds.length === 0) {
        return new Set();
    }
    const rows = await strapi.documents(PROTOPRACTICE_UID).findMany({
        filters: { $and: [{ documentId: { $in: documentIds } }, participantFilter(userId)] },
        fields: ['documentId'],
        limit: documentIds.length
    });
    return new Set(rows.map(({ documentId }) => documentId));
}

/**
 * What a teacher sees of a protopractice they do not take part in: enough for the cards on the
 * school and profile pages (title, template, schools), none of the people and no tabs. The
 * detail page stays closed to them (`findOne` answers 404). `isSummary` tells the frontend
 * mapper that owners and members are missing on purpose.
 *
 * @param {Object} row - sanitized protopractice
 * @returns {Object}
 */
function toSummary(row) {
    const { base, tabs, ...rest } = row;
    const summary = { ...rest, isSummary: true };

    if (base) {
        summary.base = {
            id: base.id,
            title: base.title,
            ...(Array.isArray(base.schools)
                ? { schools: base.schools.map(({ members, ...school }) => school) }
                : {})
        };
    }
    return summary;
}

const selfAndSubtabs = (tab) => [tab, ...(tab.subtabs ?? [])];

/**
 * Every tab and subtab documentId in the populated `tabs` of a protopractice, across the
 * populated locale rows.
 *
 * @param {Object} row - protopractice
 * @returns {Array<string>}
 */
function tabDocumentIdsOf(row) {
    return (row.tabs ?? [])
        .flatMap((tab) => [
            ...selfAndSubtabs(tab),
            ...(tab.localizations ?? []).flatMap(selfAndSubtabs)
        ])
        .map(({ documentId }) => documentId)
        .filter(Boolean);
}

/**
 * A protopractice without the given tabs, at every level `PROTOPRACTICE_POPULATE` reaches. The
 * locale rows of a kept tab share its documentId and stay; only their subtabs are filtered.
 *
 * @param {Object} row - protopractice
 * @param {Set<string>} hiddenIds - tab documentIds
 * @returns {Object}
 */
function stripTabs(row, hiddenIds) {
    if (!Array.isArray(row.tabs)) {
        return row;
    }

    const visible = (tabs) => tabs.filter(({ documentId }) => !hiddenIds.has(documentId));
    const withVisibleSubtabs = (tab) =>
        Array.isArray(tab.subtabs) ? { ...tab, subtabs: visible(tab.subtabs) } : tab;

    return {
        ...row,
        tabs: visible(row.tabs).map((tab) => {
            const stripped = withVisibleSubtabs(tab);
            return Array.isArray(tab.localizations)
                ? { ...stripped, localizations: tab.localizations.map(withVisibleSubtabs) }
                : stripped;
        })
    };
}

module.exports = {
    PROTOPRACTICE_POPULATE,
    participantFilter,
    findParticipatingDocumentIds,
    tabDocumentIdsOf,
    stripTabs,
    toSummary
};
