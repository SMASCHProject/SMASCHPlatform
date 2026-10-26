import { MixedMedia, StrapiUploadFileField, StrapiUploadFileRef } from '../../../types';
import { isFileToUpload } from '../../../utils';
import { makeFileInfo } from '../../helpers';

export const prepareGalleryImages = (
    files: MixedMedia[],
    schoolId: number,
    field: StrapiUploadFileField
): FormData[] => {
    return files
        .map((item) => {
            if (isFileToUpload(item)) {
                const formData = new FormData();
                formData.append('files', item.data);
                formData.append('ref', StrapiUploadFileRef.School);
                formData.append(`field`, field);
                formData.append(`refId`, schoolId.toString());
                formData.append('fileInfo', JSON.stringify(makeFileInfo(item)));
                return formData;
            } else {
                return null;
            }
        })
        .filter((formData) => formData !== null) as FormData[];
};
