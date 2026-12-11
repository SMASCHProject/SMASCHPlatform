'use strict';

const { createErrorResponse } = require('../../../utils/error');

/*
  -fileIds: Ids of files you uploaded and now want to move
  -folderName: Name of the folder that you want to move the files into. It identifies the owner
    of the files: the numeric user id under "profilePictures", the school documentId under
    "schoolPictures", the protopractice documentId under "protopracticesImages". Never a title --
    `can-move-files` derives the permission from exactly this name.
  -parentFolderName: Folders that are created on boot. They hold a group of children folders.
    e.g. 'profilePictures', 'schoolPictures', 'protopracticesImages'

  Finally the media library structure should look like this:

  - profilePictures
    - 42 (numeric user id)
      - file1.jpg
  - schoolPictures
    - k3y8ftq1z0s (school documentId)
      - file2.png
      - file3.jpg
  - protopracticesImages
    - h9x2mn4pq7w (protopractice documentId)
      - file4.pdf
  ...
*/

module.exports = {
    moveFilesToFolder: async (ctx) => {
        try {
            // get request params
            const requestBody =
                typeof ctx.request.body === 'object'
                    ? ctx.request.body
                    : JSON.parse(ctx.request.body);
            const fileIds = requestBody.fileIds;
            const folderName = requestBody.folderName;
            const parentFolderName = requestBody.parentFolderName;

            // Check if request params exist
            if (!fileIds || fileIds.length < 1) {
                ctx.status = 422;
                ctx.body = createErrorResponse(undefined, 'No file ids provided', undefined);
                return;
            }
            if (!folderName) {
                ctx.status = 422;
                ctx.body = createErrorResponse(undefined, 'No folder name provided', undefined);
                return;
            }
            if (!parentFolderName) {
                ctx.status = 422;
                ctx.body = createErrorResponse(
                    undefined,
                    'No parent folder name provided',
                    undefined
                );
                return;
            }

            // Check for validity of request params
            if (typeof folderName !== 'string') {
                ctx.status = 422;
                ctx.body = createErrorResponse(
                    undefined,
                    'folder name has to be a string',
                    undefined
                );
                return;
            }
            if (fileIds.some((id) => typeof id !== 'number')) {
                ctx.status = 422;
                ctx.body = createErrorResponse(undefined, 'file ids have to be numbers', undefined);
                return;
            }
            if (typeof parentFolderName !== 'string') {
                ctx.status = 422;
                ctx.body = createErrorResponse(
                    undefined,
                    'parent folder name has to be a string',
                    undefined
                );
                return;
            }

            // Get file entries
            let fileEntries = await Promise.all(
                fileIds.map((id) =>
                    strapi.db.query('plugin::upload.file').findOne({
                        where: { id: id.toString() }
                    })
                )
            );

            // Filter out unfound file entries
            fileEntries = fileEntries.filter((x) => x !== null);

            if (fileEntries.length < 1) {
                ctx.status = 404;
                ctx.body = createErrorResponse(
                    404,
                    `No files with ids ${fileIds.join(', ')} found`,
                    'NotFoundError'
                );
                return;
            }
            if (fileEntries.length < fileIds.length) {
                const notFoundIds = fileIds.filter(
                    (id) => !fileEntries.some((file) => file.id === id)
                );
                ctx.status = 404;
                ctx.body = createErrorResponse(
                    404,
                    `Files with ids ${notFoundIds.join(', ')} not found`,
                    'NotFoundError'
                );
                return;
            }

            // Get the parent folder
            const parentsFolder = await strapi
                .query('plugin::upload.folder')
                .findOne({ where: { name: parentFolderName } });

            if (!parentsFolder) {
                ctx.status = 404;
                ctx.body = createErrorResponse(
                    404,
                    `No folder with name ${parentFolderName} found`,
                    'NotFoundError'
                );
                return;
            }

            // Create the actual target folder to move your files into, if it doesn't exist
            let targetFolder = await strapi
                .query('plugin::upload.folder')
                .findOne({ where: { name: folderName, parent: parentsFolder } });

            if (!targetFolder) {
                targetFolder = await strapi.plugins.upload.services.folder.create({
                    name: folderName,
                    parent: parentsFolder.id.toString()
                });
            }

            // move files into target folder
            const movedFiles = [];
            for (let i = 0; i < fileEntries.length; i++) {
                const movedFile = await strapi.plugins.upload.services.upload.updateFileInfo(
                    fileEntries[i].id,
                    {
                        folder: targetFolder.id
                    }
                );
                movedFiles.push(movedFile);
            }

            ctx.body = { data: movedFiles, meta: {} };
        } catch (err) {
            // The response stays generic on purpose, but swallowing the cause left a 500 with
            // nothing to debug.
            strapi.log.error(`filemover: moving files failed: ${err?.message}`);
            ctx.status = 500;
            ctx.body = createErrorResponse(500, 'Something went wrong', 'InternalServerError');
        }
    }
};
