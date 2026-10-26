import { UploadType, UploadedMedia, RFile, AllUploadTypes } from '../../types/Upload';
import { removeEmptyValues } from '../../utils';

const mapFileType = (mimeType: string): AllUploadTypes => {
    if (mimeType.includes('image')) return UploadType.Image;
    if (mimeType.includes('video')) return UploadType.Video;
    else return UploadType.Document;
};

export const mapRFile = (rFile?: RFile | null): UploadedMedia<AllUploadTypes> | undefined => {
    if (!rFile) return undefined;
    const { id, documentId, url, alternativeText, caption, name, mime, size, is360 } = rFile;

    const isDev = process.env.APP_ENV === 'development';
    const domain = isDev ? process.env.STRAPI_BASE_URL : process.env.STRAPI_PRODUCTION_URL;

    const type = mapFileType(mime);
    return {
        id,
        documentId,
        uniqueMediaId: `${type}_${documentId}`,
        type,
        name,
        url: `${domain}${url}`,
        description: alternativeText ?? undefined,
        source: caption ?? undefined,
        size,
        is360: is360 ?? undefined
    };
};

export const mapRFiles = (remoteFiles?: RFile[] | null): UploadedMedia<AllUploadTypes>[] => {
    if (!remoteFiles || remoteFiles.length === 0) return [];
    return removeEmptyValues(remoteFiles.map(mapRFile));
};

export const mapRImage = (rFile?: RFile | null): UploadedMedia<UploadType.Image> | undefined => {
    if (!rFile) return undefined;

    const { id, documentId, url, alternativeText, caption, name, size } = rFile;

    const isDev = process.env.APP_ENV === 'development';
    const domain = isDev ? process.env.STRAPI_BASE_URL : process.env.STRAPI_PRODUCTION_URL;

    return {
        id,
        documentId,
        uniqueMediaId: `${UploadType.Image}_${documentId}`,
        type: UploadType.Image,
        name,
        url: `${domain}${url}`,
        description: alternativeText ?? undefined,
        source: caption ?? undefined,
        size
    };
};

export const mapRImages = (remoteFiles?: RFile[] | null): UploadedMedia<UploadType.Image>[] => {
    if (!remoteFiles || remoteFiles.length === 0) return [];
    return removeEmptyValues(remoteFiles.map(mapRImage));
};
