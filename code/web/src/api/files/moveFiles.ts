// Only the upload server actions may move files
import 'server-only';

import { postToCMS } from '../postToCMS';
import { Endpoint } from '../../../constants';
import { RFile, RParentFolder, InternalFile } from '../../types/Upload';
import { requireCurrentUserToken } from '../../auth/authSession';

async function moveFiles({
    fileIds,
    folderName,
    parentFolderName
}: {
    fileIds: number[];
    folderName: string;
    parentFolderName: RParentFolder;
}): Promise<{ files: InternalFile[] | null; error: Error | null }> {
    try {
        const jwt = await requireCurrentUserToken();
        const { data, error } = await postToCMS<RFile[]>({
            endpoint: Endpoint.FILEMOVER,
            jwt,
            body: JSON.stringify({
                fileIds,
                folderName,
                parentFolderName
            })
        });
        return { files: data ?? null, error: error ?? null };
    } catch (error) {
        return {
            files: null,
            error: error as Error
        };
    }
}

export { moveFiles };
