'use strict';

const { allPopulatePaths, populatePathsOf } = require('./registry');
const { sanitizeOutput } = require('../../utils/sanitizeOutput');
const { findUserForVisibility } = require('../policies/user-visibility');
const { stripUsersInResponse } = require('../users/stripUsersInResponse');

const TAB_UID = 'api::tab.tab';

/**
 * The seam to data access. `mutateBlock` only knows this interface, not `strapi.documents` —
 * which lets the tests run against a small in-memory store instead of a `global.strapi` mock, and
 * makes the migration of Strapi data access noted in docs/de/10-entwicklung/architektur.md a matter of one file rather than
 * fifteen.
 *
 * @typedef {Object} TabStore
 * @property {(args: {tabId: string, locale?: string}) => Promise<Object|null>} read
 * @property {(args: {tabId: string, locale: string, content: Array<Object>,
 *            populate?: string[]}) => Promise<Object>} write
 *            `populate` is only needed when the caller reads the result. The localization writes
 *            omit it — their result is discarded, and populating it would only inflate the payload.
 *            With `populate`, the returned entry is sanitized (no private user columns).
 * @property {(work: () => Promise<any>) => Promise<any>} runAtomically
 */

/**
 * Reads populate the paths of **all** block types, not just those of the addressed one. The write
 * sends the whole `content` array back; anything not read would be lost for the other blocks of
 * the same tab as soon as Strapi does not merge a component by its id. Each handler used to read
 * only its own paths.
 */
const READ_POPULATE = [
    ...allPopulatePaths('content'),
    'localizations',
    ...allPopulatePaths('localizations.content')
];

/** The response only needs the paths of the mutated block type. */
const responsePopulate = (block) => populatePathsOf(block, 'content');

// The document service types `populate` as a generated per-content-type shape, which a plain list
// of paths does not satisfy — even though that is what Strapi accepts at runtime and what the
// tab helpers have always passed. Cast at the boundary rather than weakening the TabStore types.
const asPopulate = (paths) => /** @type {any} */ (paths);

/**
 * The caller of the current request. Read from Strapi's request context (AsyncLocalStorage)
 * rather than threaded through the fifteen building-block services. Without a request (a script,
 * a test) there is no caller, and every author counts as foreign.
 *
 * @returns {Promise<Object|null>}
 */
const findCaller = () => {
    const userId = strapi.requestContext?.get()?.state?.user?.id;
    return userId ? findUserForVisibility(userId) : Promise.resolve(null);
};

/** @type {TabStore} */
const documentsStore = {
    read: ({ tabId, locale }) =>
        strapi.documents(TAB_UID).findOne({
            documentId: tabId,
            locale,
            populate: asPopulate(READ_POPULATE)
        }),

    write: async ({ tabId, locale, content, populate }) => {
        const written = await strapi.documents(TAB_UID).update({
            documentId: tabId,
            locale,
            data: { content },
            populate: asPopulate(populate)
        });
        // Only the populated write is read by anyone (mutateBlock descends into it for the
        // response). Its `author` relations come back as full user rows, so strip the private
        // columns and reduce every author to what the caller may see before the result leaves
        // the store. The localization writes carry no populate and their result is discarded.
        if (!populate) {
            return written;
        }
        return stripUsersInResponse(
            await sanitizeOutput(written, TAB_UID),
            TAB_UID,
            await findCaller()
        );
    },

    /**
     * Brackets the writes where the database allows it. The document service wraps each of its own
     * calls in `strapi.db.transaction` anyway and reuses an existing context, so the outer bracket
     * should absorb the inner ones.
     *
     * Does not rely on that: `mutateBlock` writes sequentially and reports which locales were
     * already written if one fails. Without a transaction the state stays traceable instead of
     * diverging unnoticed as it did before.
     */
    runAtomically: (work) =>
        typeof strapi?.db?.transaction === 'function' ? strapi.db.transaction(work) : work()
};

module.exports = { documentsStore, responsePopulate, READ_POPULATE };
