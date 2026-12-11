'use strict';

const { ownsFolder, ownsFile } = require('../../../features/policies/upload-ownership');

const FILE_UID = 'plugin::upload.file';

/* Guards `POST /api/moveFilesToFolder`.
 *
 * The route shipped with `policies: []` while the permission is enabled for the authenticated
 * role, so any logged-in user could move any file anywhere — including out of somebody else's
 * protopractice folder.
 *
 * Two halves, both required:
 *   1. the target folder has to belong to the caller (`profilePictures/<own id>`,
 *      `schoolPictures/<own school documentId>`, `protopracticesImages/<documentId of a
 *      protopractice they take part in>`)
 *   2. every file being moved has to belong to them as well — otherwise the first half would
 *      still allow dragging foreign files into one's own folder
 *
 * The handler validates shapes and reports 422/404 itself; this only decides authorisation, so a
 * malformed body is left to the handler.
 */
module.exports = async (ctx, config, { strapi }) => {
    const user = ctx.state.user;

    if (!user) {
        return false;
    }

    const body =
        typeof ctx.request.body === 'object'
            ? ctx.request.body
            : JSON.parse(ctx.request.body ?? '{}');
    const { fileIds, folderName, parentFolderName } = body ?? {};

    if (!Array.isArray(fileIds) || fileIds.length === 0 || !folderName || !parentFolderName) {
        // Let the handler answer 422 for a malformed request rather than masking it as a 403.
        return true;
    }

    const mayUseTarget = await ownsFolder({ user, parentFolderName, folderName });

    if (!mayUseTarget) {
        strapi.log.warn(
            `can-move-files: user ${user.id} may not move files into ${parentFolderName}/${folderName}`
        );
        return false;
    }

    const files = await strapi.db.query(FILE_UID).findMany({
        where: { id: { $in: fileIds } },
        populate: { folder: { populate: ['parent'] } }
    });

    for (const file of files) {
        if (!(await ownsFile({ user, file }))) {
            strapi.log.warn(`can-move-files: user ${user.id} may not move file ${file.id}`);
            return false;
        }
    }

    return true;
};
