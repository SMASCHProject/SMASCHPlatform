'use server';

import { getCurrentUserToken } from '../../auth/authSession';
import { getLogger } from '../../logger/logger';
import { RParentFolder } from '../../types';
import { getSchoolUploadPurpose } from '../../utils/uploadPolicy';
import { getUploadableFiles } from '../files/getUploadableFiles';
import { uploadFiles } from '../files/uploadFiles';

const logger = getLogger('uploadSchoolImages');

// The purpose follows from the `field` each FormData targets, never from anything else the
// client sends: gallery images and the interests/vision/motivation media have different limits.
const isEveryFileUploadable = (media: FormData[], schoolId: string) =>
    media.every((formData) => {
        const field = formData.get('field');
        const purpose = getSchoolUploadPurpose(field);
        if (!purpose) {
            logger.warn({ schoolId, field }, 'Upload rejected: not a school media field');
            return false;
        }
        return !!getUploadableFiles(formData, 'files', purpose, { schoolId });
    });

async function uploadSchoolImages(
    media: FormData[],
    schoolId: string
): Promise<{ success: boolean; error: string | null }> {
    const jwt = await getCurrentUserToken();
    if (!jwt)
        return {
            success: false,
            error: 'User is not authenticated'
        };

    if (media.length === 0) {
        return {
            success: false,
            error: 'No files to upload'
        };
    }

    if (!isEveryFileUploadable(media, schoolId)) {
        return {
            success: false,
            error: 'Upload rejected'
        };
    }

    try {
        const uploadedFiles = await uploadFiles(schoolId, RParentFolder.SCHOOLS, media);
        return {
            success: uploadedFiles ? true : false,
            error: null
        };
    } catch (error) {
        return {
            success: false,
            error: (error as Error).message
        };
    }
}

export { uploadSchoolImages };
