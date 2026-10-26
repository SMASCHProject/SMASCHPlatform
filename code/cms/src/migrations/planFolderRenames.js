'use strict';

/*
Decision logic of `./renameProtopracticeFolders.js`, kept pure so it can be tested without
a database. It never touches Strapi: it takes the child folders of `protopracticesImages` and the
protopractices, and answers what should happen to each folder.
*/

/**
 * Collects the documentIds per `base.title`, deduplicated.
 *
 * The deduplication is defensive: `protopractic` is neither localized nor draft/publish, so the
 * query engine returns one row per document today. Should either be switched on, the same
 * document would come back once per row and must not look like two competing candidates.
 *
 * @param {Array<Object>} protopractices - with `documentId` and `base.title`
 * @returns {Map<string, string[]>}
 */
const groupDocumentIdsByTitle = (protopractices) => {
    const byTitle = new Map();

    for (const protopractice of protopractices) {
        const title = protopractice?.base?.title;
        const documentId = protopractice?.documentId;

        if (!title || !documentId) {
            continue;
        }
        const known = byTitle.get(title) ?? [];

        if (!known.includes(documentId)) {
            byTitle.set(title, [...known, documentId]);
        }
    }

    return byTitle;
};

/**
 * Sorts the child folders of `protopracticesImages` into what the migration may do with them.
 *
 * The rule the folder name has to end up following is `protopracticesImages/<pp documentId>`;
 * historically it was `protopracticesImages/<base.title>`, which is neither unique nor owned (see
 * `src/features/policies/upload-ownership.js`).
 *
 * Titles are matched exactly. A near miss — different case, a stray space — is reported as an
 * orphan rather than guessed at: an orphan costs a manual look, a wrong rename hands somebody
 * else's files to a stranger.
 *
 * @param {Object} params
 * @param {Array<{id: number|string, name: string}>} params.folders - direct children only
 * @param {Array<Object>} params.protopractices - with `documentId` and `base.title`
 * @returns {{
 *   renames: Array<{folderId: number|string, folderName: string, documentId: string}>,
 *   alreadyMigrated: Array<{folderId: number|string, folderName: string}>,
 *   orphans: Array<{folderId: number|string, folderName: string}>,
 *   ambiguous: Array<{folderId: number|string, folderName: string, candidates: string[], reason: string}>
 * }}
 */
const planFolderRenames = ({ folders = [], protopractices = [] } = {}) => {
    const byTitle = groupDocumentIdsByTitle(protopractices);
    const knownDocumentIds = new Set(
        protopractices.map((protopractice) => protopractice?.documentId).filter(Boolean)
    );
    // Folder names that are taken already, so a rename cannot collide with a sibling.
    const takenNames = new Set(folders.map((folder) => folder.name));

    const plan = { renames: [], alreadyMigrated: [], orphans: [], ambiguous: [] };

    for (const folder of folders) {
        const entry = { folderId: folder.id, folderName: folder.name };

        if (knownDocumentIds.has(folder.name)) {
            plan.alreadyMigrated.push(entry);
            continue;
        }

        const candidates = byTitle.get(folder.name) ?? [];

        if (candidates.length === 0) {
            plan.orphans.push(entry);
            continue;
        }

        if (candidates.length > 1) {
            plan.ambiguous.push({
                ...entry,
                candidates,
                reason: 'several protopractices share this title'
            });
            continue;
        }

        const [documentId] = candidates;

        /* A folder of that name exists already — the frontend has been writing documentId folders
         * while this one still carried the title. Both hold files of the same protopractice and
         * have to be merged by hand; renaming would give two siblings the same name.
         */
        if (takenNames.has(documentId)) {
            plan.ambiguous.push({
                ...entry,
                candidates,
                reason: 'a sibling folder with the target name exists already'
            });
            continue;
        }

        plan.renames.push({ ...entry, documentId });
    }

    return plan;
};

module.exports = { planFolderRenames, groupDocumentIdsByTitle };
