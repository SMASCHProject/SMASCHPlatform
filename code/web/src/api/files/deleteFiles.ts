'use server';

import { Endpoint } from '../../../constants';
import { requireCurrentUserToken } from '../../auth/authSession';
import { getLogger } from '../../logger/logger';
import { RFile } from '../../types';
import { deleteFromCMS } from '../deleteFromCMS';

const logger = getLogger('deleteFiles');

export const deleteFile = async (
    fileId: number
): Promise<{ fileId: number | null; error?: string }> => {
    const jwt = await requireCurrentUserToken();
    const { success, error } = await deleteFromCMS<RFile>({
        endpoint: Endpoint.DELETE_FILES,
        jwt,
        id: fileId.toString()
    });

    if (success) {
        return { fileId };
    } else {
        return { fileId: null, error: error?.message };
    }
};

type DeletionsResult = { deletedFileIds: number[]; failedIndices: number[] };

export const deleteFiles = async (fileIds: number[]) => {
    try {
        const { deletedFileIds, failedIndices } = await Promise.allSettled(
            fileIds.map(async (fileId) => await deleteFile(fileId))
        )
            .then((promiseResults) => {
                return promiseResults.reduce<DeletionsResult>(
                    (collection, result, i) => {
                        if (result.status === 'fulfilled' && !!result.value.fileId) {
                            return {
                                ...collection,
                                deletedFileIds: [...collection.deletedFileIds, result.value.fileId]
                            };
                        } else
                            return {
                                ...collection,
                                failedIndices: [...collection.failedIndices, i]
                            };
                    },
                    { deletedFileIds: [], failedIndices: [] }
                );
            })
            .catch((e) => {
                throw new Error('Could not delete files:', e);
            });

        // Failures are only logged; the user is not told which files did not make it.
        if (failedIndices.length > 0)
            logger.warn(
                { failedFileIds: fileIds.filter((_, i) => failedIndices.includes(i)) },
                'Some files could not be deleted'
            );

        if (!deletedFileIds || deletedFileIds.length !== fileIds.length)
            throw new Error('Could not delete files');

        return { deletedFileIds: deletedFileIds, failedIndices: failedIndices };
    } catch (error) {
        throw new Error('Something went wrong deleting files:' + JSON.stringify(error));
    }
};
