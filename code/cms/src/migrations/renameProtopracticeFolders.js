'use strict';

/*
Renames every folder below `protopracticesImages` from the protopractice *title* to the
protopractice *documentId*.

Why: file ownership is derived from the folder a file sits in (`src/features/policies/
upload-ownership.js`). While the folder carried the title, ownership was for the taking — a title
is neither unique nor owned, so anyone could create a protopractice with a foreign title and
thereby gain the right to move and delete every file below `protopracticesImages/<that title>`.
A rename by the rightful owner also orphaned its own folder.

Runs on every bootstrap (`src/index.js`) because production is deploy-only — there is no shell
for a one-off script. It is idempotent: a folder already named after a documentId is skipped, so
once every folder is migrated a boot only reads and logs. Folders it cannot decide on are left
untouched and logged:

  - orphans: no protopractice carries that title (hand-made folders, deleted protopractices).
  - ambiguous: several protopractices share the title, or a sibling already carries the target
    name (the frontend wrote documentId folders while this one still had the title; both hold
    files of the same protopractice and have to be merged by hand).

Near misses (different case, a stray space) count as orphans on purpose: a wrong rename hands
somebody else's files to a stranger.

Only `upload_folders.name` changes. Strapi builds `path` from numeric `pathId`s and no upload
provider is configured (the files sit flat under `public/uploads`), so no file and nothing on
disk moves. The decision logic is pure and lives in `./planFolderRenames.js`.
*/

const { planFolderRenames } = require('./planFolderRenames');
const { PARENT_FOLDER } = require('../features/policies/upload-ownership');

const FOLDER_UID = 'plugin::upload.folder';
const PROTOPRACTIC_UID = 'api::protopractic.protopractic';

/**
 * Reads the two lists the plan is built from.
 *
 * The query engine is used on purpose: it has no default pagination, so nothing is silently cut
 * off at the first page, and this is a read of raw rows, not a content API response.
 *
 * @param {Object} strapi
 * @returns {Promise<{parentFolder: Object|null, folders: Array<Object>, protopractices: Array<Object>}>}
 */
const collect = async (strapi) => {
    // The root folder only; a same-named subfolder must not shadow it and get its children renamed.
    const parentFolder = await strapi.db.query(FOLDER_UID).findOne({
        where: { name: PARENT_FOLDER.PROTOPRACTICE_IMAGES, parent: null }
    });

    if (!parentFolder) {
        return { parentFolder: null, folders: [], protopractices: [] };
    }

    const folders = await strapi.db.query(FOLDER_UID).findMany({
        where: { parent: { id: parentFolder.id } },
        orderBy: { name: 'asc' }
    });

    const protopractices = await strapi.db.query(PROTOPRACTIC_UID).findMany({
        populate: { base: true }
    });

    return { parentFolder, folders, protopractices };
};

/**
 * @param {Object} strapi
 * @param {Object} plan - what `planFolderRenames` returned
 */
const logPlan = (strapi, plan) => {
    for (const { folderId, folderName, documentId } of plan.renames) {
        strapi.log.info(
            `protopractice folder rename: #${folderId} "${folderName}" -> "${documentId}"`
        );
    }
    for (const { folderId, folderName } of plan.orphans) {
        strapi.log.warn(
            `protopractice folder rename: #${folderId} "${folderName}" matches no protopractice ` +
                'title, left untouched'
        );
    }
    for (const { folderId, folderName, candidates, reason } of plan.ambiguous) {
        strapi.log.warn(
            `protopractice folder rename: #${folderId} "${folderName}" is ambiguous (${reason}; ` +
                `candidates: ${candidates.join(', ')}), left untouched — needs a human`
        );
    }
};

/**
 * @param {{strapi: Object}} params
 * @returns {Promise<{renamed: number, alreadyMigrated: number, orphans: number, ambiguous: number}>}
 */
const renameProtopracticeFolders = async ({ strapi }) => {
    const { parentFolder, folders, protopractices } = await collect(strapi);

    if (!parentFolder) {
        strapi.log.warn(
            `protopractice folder rename: no root folder "${PARENT_FOLDER.PROTOPRACTICE_IMAGES}" ` +
                '— nothing to do'
        );
        return { renamed: 0, alreadyMigrated: 0, orphans: 0, ambiguous: 0 };
    }

    const plan = planFolderRenames({ folders, protopractices });

    logPlan(strapi, plan);

    for (const { folderId, documentId } of plan.renames) {
        await strapi.db
            .query(FOLDER_UID)
            .update({ where: { id: folderId }, data: { name: documentId } });
    }

    const summary = {
        renamed: plan.renames.length,
        alreadyMigrated: plan.alreadyMigrated.length,
        orphans: plan.orphans.length,
        ambiguous: plan.ambiguous.length
    };

    strapi.log.info(`protopractice folder rename: ${JSON.stringify(summary)}`);

    return summary;
};

module.exports = { renameProtopracticeFolders };
