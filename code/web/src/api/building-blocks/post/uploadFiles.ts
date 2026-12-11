'use server';

/**
 * Uploads the files of a new post (FormData: `files`, `ppDocumentId`) after checking each against
 * the upload policy, and moves them into the protopractice's folder.
 *
 * Returns the urls in the order the files were sent. Whether a file is a 360° video is the
 * caller's metadata for the post body, so the caller pairs it with the urls by index.
 */

import { getLogger } from '../../../logger/logger';
import { RParentFolder, UploadPurpose } from '../../../types';
import { getUploadableFiles } from '../../files/getUploadableFiles';
import { moveFiles } from '../../files/moveFiles';
import { upload } from '../../files/uploadFiles';

const logger = getLogger('postBoardUpload');

async function uploadFilesToPostBoard(formData: FormData): Promise<string[] | undefined> {
    const ppDocumentId = formData.get('ppDocumentId');
    if (typeof ppDocumentId !== 'string' || !ppDocumentId) {
        logger.warn('Post board upload without a protopractice documentId');
        return undefined;
    }

    const files = getUploadableFiles(formData, 'files', UploadPurpose.PostBoard, {
        ppDocumentId
    });
    if (!files) return undefined;

    try {
        const uploadData = new FormData();
        files.forEach((file) => {
            uploadData.append('files', file);
        });

        const { files: uploadFiles, error: uploadFilesError } = await upload(uploadData);
        if (uploadFilesError) {
            logger.error(
                { err: uploadFilesError, ppDocumentId },
                'Could not upload files to strapi'
            );
            return undefined;
        }

        if (uploadFiles) {
            const { files: movedFiles, error: moveError } = await moveFiles({
                fileIds: uploadFiles.map((u) => u.id),
                folderName: ppDocumentId,
                parentFolderName: RParentFolder.PP_FOLDER
            });

            if (moveError) {
                logger.error(
                    { err: moveError, ppDocumentId },
                    'Could not move post board files to protopractice folder'
                );
                return undefined;
            }
            if (movedFiles) {
                // Strapi answers the upload in request order, and the fileMover keeps that order
                return movedFiles.map((f) => f.url);
            }
        }
    } catch (error) {
        logger.error({ err: error, ppDocumentId }, 'Could not upload files to post board');
        return undefined;
    }
}

export { uploadFilesToPostBoard };
