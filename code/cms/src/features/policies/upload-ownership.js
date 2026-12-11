// Who may touch which uploaded file.
//
// There is no owner on a file: `createdBy` is empty for all 629 files in the database (the admin
// panel sets it, the content API does not), and only 267 carry a `related` entry — mostly
// pointing at a *component* (`building-block.bb-media`), not at the entity that owns it. What does
// exist is the folder layout the frontend maintains through `POST /moveFilesToFolder`:
//
//   profilePictures/<numeric user id>     — one folder per user, set in uploadProfilePicture.ts
//   schoolPictures/<school documentId>    — set in uploadSchoolImages.ts
//   protopracticesImages/<pp documentId>  — `ppDocumentId`, set in the three building block
//                                           upload actions
//
// The protopractice folder used to be named after `base.title`, which made this check
// exploitable: a title is neither unique nor owned, so anybody could create a protopractice
// with the title of a foreign one and thereby gain delete and move rights on every file below
// `protopracticesImages/<that title>`. A rename by the rightful owner also orphaned the folder.
// The documentId is unique, unguessable in practice and stable across renames and locales.
// Existing folders are renamed at boot by `src/migrations/renameProtopracticeFolders.js`.
//
// So the folder *is* the attribution, and these checks read it. Consequences, on purpose:
//   - A file that has not been moved yet is fair game. Uploading and moving are two requests, and
//     the upload plugin drops content API uploads into its own folder in between (see
//     `isUnassignedFolder`); refusing those would break the upload flow and leave failed uploads
//     undeletable.
//   - Files in hand-made folders (`Example Test`, `VR+`, …) belong to nobody by this rule and cannot
//     be deleted through the content API at all. That is the intended direction: those were
//     created in the admin panel and stay with it.

const { isProtopracticeParticipant } = require('./protopractic-checks');

const PARENT_FOLDER = {
    PROFILE_PICTURES: 'profilePictures',
    SCHOOL_PICTURES: 'schoolPictures',
    PROTOPRACTICE_IMAGES: 'protopracticesImages'
};

const USER_UID = 'plugin::users-permissions.user';

/* Mirrors `hasEditRights` in the frontend: maintaining the school profile is open to editors,
 * not just admins.
 */
const hasSchoolEditRights = (user) =>
    user?.schoolEditRights === 'admin' || user?.schoolEditRights === 'editor';

/**
 * Loads the caller's school. `ctx.state.user` carries the scalar fields only, so the relation
 * needs a lookup.
 *
 * @param {Object} user - as found on `ctx.state.user`
 * @returns {Promise<Object|null>} the school with `id` and `documentId`, or null
 */
const findSchoolOfUser = async (user) => {
    if (!user?.id) {
        return null;
    }
    const issuer = await strapi.db.query(USER_UID).findOne({
        where: { id: user.id },
        populate: ['school']
    });

    return issuer?.school ?? null;
};

/**
 * Whether the caller takes part in the protopractice with that documentId.
 *
 * A documentId that belongs to no protopractice — a leftover title folder, a template, an
 * invented value — resolves to nothing and is refused. That is what we want: template content is
 * read-only (`ProtopracticePOV.Preview`), and a folder outside the scheme belongs to nobody.
 *
 * `isProtopracticeParticipant` reads `base.owners` and `base.members`, so both are populated.
 *
 * @param {Object} params
 * @param {Object} params.user
 * @param {string} params.documentId
 * @returns {Promise<boolean>}
 */
const takesPartInProtopractice = async ({ user, documentId }) => {
    if (!user?.id || !documentId) {
        return false;
    }
    const protopractice = await strapi.documents('api::protopractic.protopractic').findOne({
        documentId: String(documentId),
        populate: ['base', 'base.owners', 'base.members']
    });

    if (!protopractice) {
        return false;
    }

    return isProtopracticeParticipant({ protopractice, user });
};

/**
 * Whether the caller owns the folder `<parentFolderName>/<folderName>`.
 *
 * Used for both directions: choosing a target folder (`filemover`) and judging where a file
 * currently sits (`destroy`).
 *
 * @param {Object} params
 * @param {Object} params.user
 * @param {string} params.parentFolderName - one of the three roots, anything else is refused
 * @param {string} params.folderName - own user id, school documentId or protopractice documentId
 * @returns {Promise<boolean>}
 */
const ownsFolder = async ({ user, parentFolderName, folderName }) => {
    if (!user?.id || !folderName) {
        return false;
    }

    if (parentFolderName === PARENT_FOLDER.PROFILE_PICTURES) {
        return String(folderName) === String(user.id);
    }

    if (parentFolderName === PARENT_FOLDER.SCHOOL_PICTURES) {
        if (!hasSchoolEditRights(user)) {
            return false;
        }
        const school = await findSchoolOfUser(user);

        // The frontend names this folder after the documentId; accept the numeric id as well, so
        // an older caller does not silently lose access to its own school folder.
        return Boolean(
            school &&
            (String(folderName) === String(school.documentId) ||
                String(folderName) === String(school.id))
        );
    }

    if (parentFolderName === PARENT_FOLDER.PROTOPRACTICE_IMAGES) {
        return takesPartInProtopractice({ user, documentId: folderName });
    }

    return false;
};

/**
 * Whether a file still sits where it landed, i.e. has not been assigned to anybody yet.
 *
 * `POST /api/upload` does not leave files in the root: the plugin's content API controller puts
 * every upload into its own folder (`API Uploads`, suffixed if the name was taken) and remembers
 * that folder's id in the plugin store. The id is read from that store rather than through
 * `service('api-upload-folder').getAPIUploadFolder()`, because that call *creates* the folder when
 * it is missing — a policy must not write anything.
 *
 * Older files that sit in the root have no folder at all and count as unassigned too.
 *
 * @param {Object|null} folder
 * @returns {Promise<boolean>}
 */
const isUnassignedFolder = async (folder) => {
    if (!folder) {
        return true;
    }
    // The store is untyped, hence the annotation.
    /** @type {{ id?: number|string }|null} */
    const stored = await strapi
        .store({ type: 'plugin', name: 'upload', key: 'api-folder' })
        .get({});

    return Boolean(stored?.id && String(stored.id) === String(folder.id));
};

/**
 * Whether the caller may delete or move an existing file, judged by the folder it sits in.
 *
 * @param {Object} params
 * @param {Object} params.user
 * @param {Object|null} params.file - with `folder.parent` populated
 * @returns {Promise<boolean>}
 */
const ownsFile = async ({ user, file }) => {
    if (!user?.id || !file) {
        return false;
    }
    // Not assigned yet: the move has not happened (or failed). See the note at the top.
    if (await isUnassignedFolder(file.folder)) {
        return true;
    }

    return ownsFolder({
        user,
        parentFolderName: file.folder.parent?.name,
        folderName: file.folder.name
    });
};

/**
 * Whether the caller may attach an upload to `ref`/`refId`.
 *
 * `POST /api/upload` takes `ref`, `refId` and `field` and writes the file straight into that
 * entity's media field — so without this an authenticated user could drop an image into any
 * school's gallery or onto any profile. There is no folder involved yet, so this is the one check
 * that goes by the target entity.
 *
 * @param {Object} params
 * @param {Object} params.user
 * @param {string} params.ref - a content type uid
 * @param {string|number} params.refId
 * @returns {Promise<boolean>}
 */
const mayAttachTo = async ({ user, ref, refId }) => {
    if (!user?.id || !refId) {
        return false;
    }

    if (ref === USER_UID) {
        return String(refId) === String(user.id);
    }

    if (ref === 'api::school.school') {
        if (!hasSchoolEditRights(user)) {
            return false;
        }
        const school = await findSchoolOfUser(user);

        // The frontend sends the numeric id here (`prepareGalleryImages`), unlike the folder name.
        return Boolean(
            school &&
            (String(refId) === String(school.id) || String(refId) === String(school.documentId))
        );
    }

    // Nothing else is attached from the frontend — post and post-it media are uploaded without a
    // `ref` and linked by the building block endpoints afterwards.
    return false;
};

module.exports = {
    PARENT_FOLDER,
    hasSchoolEditRights,
    findSchoolOfUser,
    takesPartInProtopractice,
    isUnassignedFolder,
    ownsFolder,
    ownsFile,
    mayAttachTo
};
