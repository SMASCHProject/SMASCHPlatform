const {
    participantFilter,
    stripTabs,
    tabDocumentIdsOf
} = require('../../protopractic/services/readScope');

const TAB_UID = 'api::tab.tab';
const PROTOPRACTICE_UID = 'api::protopractic.protopractic';
const TEMPLATE_UID = 'api::pp-template.pp-template';

/**
 * `isTeachersOnly` is nullable; `$ne: true` would drop the NULL rows as well (`NULL <> true` is
 * not true in SQL).
 */
const NOT_TEACHERS_ONLY = { $or: [{ isTeachersOnly: false }, { isTeachersOnly: { $null: true } }] };

const documentIdsOf = (rows) => rows.map(({ documentId }) => documentId).filter(Boolean);

/**
 * The tab documentIds a user may read: the tabs and subtabs of every protopractice they take part
 * in, and those of every template (editorial content, no personal data — open to every account).
 *
 * `tab` has no relation back to its protopractice, hence the detour. Read through the query
 * engine, which is not locale-aware: the relations point at the rows of single locales, and the
 * frontend asks for the subtabs of every locale (`getAllSubTabIds`). The subtab step therefore
 * runs over all locale rows of the collected tabs.
 *
 * With `hideTeachersOnly` (pupil groups), the subtabs below a teachers-only tab are left out: the
 * frontend hides the whole subtree, but a subtab carries its own flag, which defaults to false.
 * `isTeachersOnly` is localized, so a subtab is left out as soon as one locale row of its parent
 * is flagged. The flagged tabs themselves stay in the set; `NOT_TEACHERS_ONLY` filters them per
 * locale row.
 *
 * @param {number} userId
 * @param {Object} [options]
 * @param {boolean} [options.hideTeachersOnly]
 * @returns {Promise<Set<string>>}
 */
async function findReadableTabIds(userId, { hideTeachersOnly = false } = {}) {
    const withTabs = { select: ['id'], populate: { tabs: { select: ['documentId'] } } };

    const [protopractices, templates] = await Promise.all([
        strapi.db
            .query(PROTOPRACTICE_UID)
            .findMany({ ...withTabs, where: participantFilter(userId) }),
        strapi.db.query(TEMPLATE_UID).findMany(withTabs)
    ]);
    const tabIds = [
        ...new Set(
            [...protopractices, ...templates].flatMap(({ tabs }) => documentIdsOf(tabs ?? []))
        )
    ];

    if (tabIds.length === 0) {
        return new Set();
    }

    const tabs = await strapi.db.query(TAB_UID).findMany({
        select: ['documentId', 'isTeachersOnly'],
        where: { documentId: { $in: tabIds } },
        populate: { subtabs: { select: ['documentId'] } }
    });

    const subtabIdsOf = ({ subtabs }) => documentIdsOf(subtabs ?? []);
    const hidden = new Set(
        hideTeachersOnly
            ? tabs.filter(({ isTeachersOnly }) => isTeachersOnly).flatMap(subtabIdsOf)
            : []
    );

    return new Set([...tabIds, ...tabs.flatMap(subtabIdsOf).filter((id) => !hidden.has(id))]);
}

/**
 * Whether a tab is closed to group accounts: one of its own locale rows is flagged
 * `isTeachersOnly`, or a locale row of a tab listing it as a subtab is. The parent half is the
 * rule `findReadableTabIds` hides subtabs by. The own half is stricter than the read, which
 * filters per locale row: a write names the tab, not the locale row, and the flag is copied to
 * every locale when a tab is created.
 *
 * @param {string} tabDocumentId
 * @returns {Promise<boolean>}
 */
async function isTeachersOnlyTab(tabDocumentId) {
    const flagged = await strapi.db.query(TAB_UID).findOne({
        select: ['id'],
        where: {
            isTeachersOnly: true,
            $or: [{ documentId: tabDocumentId }, { subtabs: { documentId: tabDocumentId } }]
        }
    });
    return Boolean(flagged);
}

/**
 * Of the given tab documentIds, the ones closed to group accounts: those with a flagged locale
 * row, and the subtabs below such a row. Pass every tab and subtab id a response carries; a
 * subtab carries its own flag, too. The bulk sibling of `isTeachersOnlyTab`, for reads that
 * populate tabs past the tab controller (`protopractic.tabs`).
 *
 * @param {Array<string>} documentIds
 * @returns {Promise<Set<string>>}
 */
async function findTeachersOnlyTabIds(documentIds) {
    if (documentIds.length === 0) {
        return new Set();
    }

    const flagged = await strapi.db.query(TAB_UID).findMany({
        select: ['documentId'],
        where: { isTeachersOnly: true, documentId: { $in: documentIds } },
        populate: { subtabs: { select: ['documentId'] } }
    });

    return new Set(
        flagged.flatMap(({ documentId, subtabs }) => [documentId, ...documentIdsOf(subtabs ?? [])])
    );
}

/**
 * Protopractice rows without the tabs closed to group accounts. The tab read hides them already,
 * but `tabs` populated on a protopractice read would hand a group their labels and documentIds.
 * Lives here, not next to `stripTabs`: the protopractice read scope cannot require this file back.
 *
 * @param {Array<Object>} rows - protopractices
 * @returns {Promise<Array<Object>>}
 */
async function withoutTeachersOnlyTabs(rows) {
    const hidden = await findTeachersOnlyTabIds([...new Set(rows.flatMap(tabDocumentIdsOf))]);
    return hidden.size === 0 ? rows : rows.map((row) => stripTabs(row, hidden));
}

module.exports = {
    NOT_TEACHERS_ONLY,
    findReadableTabIds,
    findTeachersOnlyTabIds,
    isTeachersOnlyTab,
    withoutTeachersOnlyTabs
};
