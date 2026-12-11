'use strict';

const { ownsFile } = require('../features/policies/upload-ownership');

const FILE_UID = 'plugin::upload.file';

/* Guards `DELETE /api/upload/files/:id`.
 *
 * `plugin::upload.content-api.destroy` is enabled for the authenticated role and the plugin route
 * carries no policy, so every logged-in user could delete every file in the media library —
 * including the pictures of other schools and every attachment inside other protopractices.
 *
 * Attribution comes from the folder the file sits in, see `upload-ownership.js`. Deleting the
 * frontend's own files stays possible: the profile picture, the school media in the edit modal,
 * and everything below `protopracticesImages/<documentId of a protopractice one takes part in>`.
 */
module.exports = async (ctx, config, { strapi }) => {
    const user = ctx.state.user;
    const fileId = ctx.params.id;

    if (!user || !fileId) {
        return false;
    }

    const file = await strapi.db.query(FILE_UID).findOne({
        where: { id: fileId },
        populate: { folder: { populate: ['parent'] } }
    });

    // Unknown id: let the handler answer 404 instead of hiding it behind a 403.
    if (!file) {
        return true;
    }

    const allowed = await ownsFile({ user, file });

    if (!allowed) {
        strapi.log.warn(
            `can-delete-file: user ${user.id} may not delete file ${file.id} in folder ${file.folder?.name ?? 'root'}`
        );
    }

    return allowed;
};
