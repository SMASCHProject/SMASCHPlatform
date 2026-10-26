import { getLogger } from '../../logger/logger';
import {
    FileToUpload,
    RFile,
    StrapiUploadFileField,
    StrapiUploadFileRef
} from '../../types/Upload';

const logger = getLogger('prepareUploads');

export const makeFileInfo = (upload: FileToUpload): Partial<RFile> => ({
    name: upload.name,
    caption: upload.source ?? '',
    alternativeText: upload.description ?? ''
});

export const prepareFormDataForUpload = (
    files: FileToUpload[],
    strapiInfo: {
        parentId: string;
        collectionRef: StrapiUploadFileRef;
        fieldType: StrapiUploadFileField;
    }
): FormData[] => {
    try {
        return files.map((file) => {
            const formData = new FormData();

            formData.append('files', file.data);
            formData.append('ref', strapiInfo.collectionRef);
            formData.append('refId', strapiInfo.parentId.toString());
            formData.append('field', strapiInfo.fieldType);
            formData.append('fileInfo', JSON.stringify(makeFileInfo(file)));
            return formData;
        });
    } catch (error) {
        logger.error(
            { err: error, parentId: strapiInfo.parentId },
            'Could not prepare form data for upload'
        );
        throw error;
    }
};
