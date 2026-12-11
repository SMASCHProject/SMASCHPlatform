'use server';

/**
 * Uploads a post-it image in three steps, after checking it against the upload policy:
 * 1. upload the image to Strapi's Uploads folder, which returns its id
 * 2. move it with the fileMover into the protopractice's folder under RParentFolder.PP_FOLDER,
 *    named after the protopractice documentId -- never its title: the CMS derives the permission
 *    to move and delete from that folder name (`upload-ownership.js`), and a title is neither
 *    unique nor owned
 * 3. return the resulting url
 *
 * Takes a FormData (`file`, `ppDocumentId`) because a server action cannot receive a File as a
 * plain argument.
 */

import { getLogger } from '../../../logger/logger';
import { RParentFolder, UploadPurpose } from '../../../types';
import { getUploadableFiles } from '../../files/getUploadableFiles';
import { moveFiles } from '../../files/moveFiles';
import { upload } from '../../files/uploadFiles';

const logger = getLogger('postitUpload');

async function uploadImageToPostit(formData: FormData): Promise<string | undefined> {
    const ppDocumentId = formData.get('ppDocumentId');
    if (typeof ppDocumentId !== 'string' || !ppDocumentId) {
        logger.warn('Post-it image upload without a protopractice documentId');
        return;
    }

    const images = getUploadableFiles(formData, 'file', UploadPurpose.Postit, { ppDocumentId });
    if (!images) return;

    try {
        const imageData = new FormData();
        // A post-it carries exactly one image
        imageData.append('files', images[0]);

        const { files: uploadImage, error: uploadImageError } = await upload(imageData);
        if (uploadImageError) {
            logger.error(
                { err: uploadImageError, ppDocumentId },
                'Could not upload post-it image to strapi'
            );
            return;
        }

        if (uploadImage) {
            const { files: movedFiles, error: moveError } = await moveFiles({
                fileIds: uploadImage.map((u) => u.id),
                folderName: ppDocumentId,
                parentFolderName: RParentFolder.PP_FOLDER
            });

            if (moveError) {
                logger.error(
                    { err: moveError, ppDocumentId },
                    'Could not move post-it image to protopractice folder'
                );
                return;
            }
            if (movedFiles) {
                const imageUrl = movedFiles[0].url;

                return imageUrl;
            }
        }
    } catch (error) {
        logger.error({ err: error, ppDocumentId }, 'Could not upload post-it image');
        return;
    }
}

export { uploadImageToPostit };
