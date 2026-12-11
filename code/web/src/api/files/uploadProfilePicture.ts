'use server';

import { getLogger } from '../../logger/logger';
import { InternalFile, RParentFolder, UploadPurpose } from '../../types/Upload';
import { getUploadableFiles } from './getUploadableFiles';
import { uploadFiles } from './uploadFiles';

const logger = getLogger('uploadProfilePicture');

const uploadProfilePicture = async (
    userId: number,
    fileData: FormData
): Promise<InternalFile | undefined> => {
    if (!getUploadableFiles(fileData, 'files', UploadPurpose.ProfilePicture, { userId }))
        return undefined;

    // uploadFiles throws on any CMS rejection; the caller only knows "undefined = failed"
    try {
        const uploaded = await uploadFiles(userId.toString(), RParentFolder.PROFILE_PICTURES, [
            fileData
        ]);
        return uploaded?.[0];
    } catch (error) {
        logger.error({ err: error, userId }, 'Could not upload profile picture');
        return undefined;
    }
};

export { uploadProfilePicture };
