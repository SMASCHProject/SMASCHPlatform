'use server';

import { Endpoint } from '../../../../constants';
import { getCurrentUserToken } from '../../../auth/authSession';
import { getLogger } from '../../../logger/logger';
import { RParentFolder, UploadPurpose } from '../../../types/Upload';
import { getUploadableFiles } from '../../files/getUploadableFiles';
import { moveFiles } from '../../files/moveFiles';
import { upload } from '../../files/uploadFiles';
import { postToCMS } from '../../postToCMS';
import { ContentTypes } from '../../requestToCMS';

const logger = getLogger('upload360Video');

type Upload360VideoBody = {
    locale: string;
    tabId: string;
    blockId: number;
    videoId: number;
};

type Upload360VideoResponse = {
    success: boolean;
};

async function upload360Video(formData: FormData): Promise<{ success: boolean; error?: string }> {
    try {
        const locale = formData.get('locale') as string;
        const tabId = formData.get('tabId') as string;
        const blockId = Number(formData.get('blockId'));
        const ppDocumentId = formData.get('ppDocumentId') as string;

        if (!locale || !tabId || !blockId || !ppDocumentId || !formData.has('videoFile')) {
            return { success: false, error: 'Missing required fields' };
        }

        const videoFiles = getUploadableFiles(formData, 'videoFile', UploadPurpose.Video360, {
            tabId,
            blockId,
            ppDocumentId
        });
        // No error text: the client then shows its generic, translated message
        if (!videoFiles) return { success: false };

        const jwt = await getCurrentUserToken();

        if (!jwt) return { success: false, error: 'No JWT' };

        // Step 1: Upload the video file to Strapi
        const videoData = new FormData();
        videoData.append('files', videoFiles[0]);

        const { files: uploadedFiles, error: uploadError } = await upload(videoData);
        if (uploadError || !uploadedFiles || uploadedFiles.length === 0) {
            logger.error(
                { err: uploadError, tabId, blockId },
                'Could not upload 360 video to strapi'
            );
            return { success: false, error: 'Could not upload video file' };
        }

        // Step 2: Move the file to the PP folder, which is named after the protopractice documentId.
        const { files: movedFiles, error: moveError } = await moveFiles({
            fileIds: uploadedFiles.map((f) => f.id),
            folderName: ppDocumentId,
            parentFolderName: RParentFolder.PP_FOLDER
        });

        if (moveError || !movedFiles || movedFiles.length === 0) {
            logger.error(
                { err: moveError, tabId, blockId, ppDocumentId },
                'Could not move 360 video to protopractice folder'
            );
            return { success: false, error: 'Could not move video file' };
        }

        const videoId = movedFiles[0].id;

        // Step 3: Link the video to the building block via the backend endpoint
        const body: Upload360VideoBody = {
            locale,
            tabId,
            blockId,
            videoId
        };

        const res = await postToCMS<Upload360VideoResponse>({
            endpoint: Endpoint.UPLOAD_360_VIDEO,
            body: JSON.stringify(body),
            contentType: ContentTypes.JSON,
            jwt
        });

        if (res.error) {
            return { success: false, error: res.error.message };
        }

        return { success: true };
    } catch (error) {
        logger.error({ err: error }, 'Could not upload 360 video');
        return {
            success: false,
            error: 'An error occurred while uploading the 360 video.'
        };
    }
}

export { upload360Video };
