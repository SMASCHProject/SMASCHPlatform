/*
The raw CMS upload, without any policy check. Server-only and no 'use server' on purpose: as a
server action it would be callable with any FormData. Callers are the purpose-bound actions
(uploadProfilePicture, uploadSchoolImages, uploadImageToPostit, uploadFilesToPostBoard,
upload360Video), which check every file against src/utils/uploadPolicy.ts first.
*/
import 'server-only';

import { Endpoint } from '../../../constants';
import { requireCurrentUserToken } from '../../auth/authSession';

import { getLogger } from '../../logger/logger';
import { InternalFile, RFile, RParentFolder } from '../../types/Upload';
import { postToCMS } from '../postToCMS';
import { ContentTypes } from '../requestToCMS';
import { moveFiles } from './moveFiles';

const logger = getLogger('uploadFiles');

async function upload(formData: FormData): Promise<{ files: RFile[] | null; error: Error | null }> {
    const jwt = await requireCurrentUserToken();
    const response = await postToCMS<RFile[]>({
        endpoint: Endpoint.UPLOAD,
        body: formData,
        contentType: ContentTypes.FORMDATA,
        jwt
    });

    if (response.error) {
        return {
            files: null,
            error: new Error(
                `Network request failed with statuscode ${response.error.status}: ${response.error.message}`
            )
        };
    } else {
        const result = response.data;
        return { files: result, error: null };
    }
}

type UploadsResult = { uploadedFileIds: number[]; failedIndices: number[] };

async function uploadFiles(
    entityId: string,
    parentFolder: RParentFolder,
    filesData: FormData[]
): Promise<InternalFile[] | undefined> {
    try {
        // upload one by one by instead of bulk upload because of memory leak issue related in strapi when bulk uploading
        // https://github.com/strapi/strapi/issues/6432

        const { uploadedFileIds, failedIndices } = await Promise.allSettled(
            filesData.map(async (val) => await upload(val))
        )
            .then((promiseResults) => {
                return promiseResults.reduce<UploadsResult>(
                    (collection, result, i) => {
                        if (result.status === 'fulfilled' && !!result.value.files) {
                            return {
                                ...collection,
                                uploadedFileIds: [
                                    ...collection.uploadedFileIds,
                                    result.value.files[0].id
                                ]
                            };
                        } else
                            return {
                                ...collection,
                                failedIndices: [...collection.failedIndices, i]
                            };
                    },
                    { uploadedFileIds: [], failedIndices: [] }
                );
            })
            .catch((e) => {
                throw new Error('Could not upload files:', e);
            });

        // Failures are only logged; the user is not told which files did not make it.
        if (failedIndices.length > 0)
            logger.warn({ entityId, failedIndices }, 'Some files could not be uploaded');

        if (!uploadedFileIds || uploadedFileIds.length !== filesData.length)
            throw new Error('Could not upload files');

        const { files: movedFiles, error: moveError } = await moveFiles({
            fileIds: uploadedFileIds,
            folderName: entityId.toString(),
            parentFolderName: parentFolder
        });

        if (moveError || !movedFiles) {
            throw new Error('Could not move files:' + JSON.stringify(moveError));
        }
        return movedFiles || [];
    } catch (error) {
        throw new Error('Something went wrong saving files:' + JSON.stringify(error));
    }
}

export { upload, uploadFiles };
