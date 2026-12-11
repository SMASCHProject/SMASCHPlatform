import {
    AllUploadTypes,
    FileToUpload,
    LinkToUpload,
    MediaToUpload,
    MixedMedia,
    UploadType,
    UploadedMedia
} from '../types/Upload';
import { isLink } from './file';
import { trimURL } from './link';
import { getNonIntersection } from './array';

export const isFileToUpload = (upload: MixedMedia): upload is FileToUpload =>
    !isUploadedMedia(upload) && (upload.data instanceof File || upload.data instanceof Blob);

const isUploadedImage = (
    upload: UploadedMedia<UploadType>
): upload is UploadedMedia<UploadType.Image> => upload.type === UploadType.Image;

const isUploadedVideo = (
    upload: UploadedMedia<UploadType>
): upload is UploadedMedia<UploadType.Video> => upload.type === UploadType.Video;

const isUploadedDocument = (
    upload: UploadedMedia<UploadType>
): upload is UploadedMedia<UploadType.Document> => upload.type === UploadType.Document;

const isUploadedImageOrDocument = (
    file: UploadedMedia<UploadType>
): file is UploadedMedia<UploadType.Document | UploadType.Image> =>
    isUploadedImage(file) || isUploadedDocument(file);

export const isUploadedFile = (
    file: UploadedMedia<UploadType>
): file is UploadedMedia<UploadType.Document | UploadType.Image | UploadType.Video> =>
    isUploadedImage(file) || isUploadedDocument(file) || isUploadedVideo(file);

export const filterOnlyImagesAndVideos = (
    uploads: UploadedMedia<AllUploadTypes>[]
): UploadedMedia<UploadType.Image | UploadType.Video>[] =>
    uploads.filter(
        ({ type }) => type === UploadType.Image || type === UploadType.Video
    ) as UploadedMedia<UploadType.Image | UploadType.Video>[];

const filterOnlyMediaToUpload = (mixedMedia: MixedMedia[]) =>
    mixedMedia.filter((u) => !isUploadedMedia(u)) as MediaToUpload[];

const filterOnlyUploadedMedia = (mixedMedia: MixedMedia[]) =>
    mixedMedia.filter(isUploadedMedia) as UploadedMedia<AllUploadTypes>[];

export const isUploadedMedia = (media: MixedMedia): media is UploadedMedia<AllUploadTypes> =>
    'uniqueMediaId' in media;

export const mixedMediaIsLink = (
    media: MixedMedia
): media is UploadedMedia<UploadType.Weblink> | LinkToUpload =>
    isUploadedMedia(media) ? media.type === UploadType.Weblink : isLink(media.data);

export const getMixedMediaFileSize = (media: MixedMedia) => {
    if (isUploadedMedia(media)) return media.size ?? 0;
    else if (isFileToUpload(media)) return media.data.size;
    else return 0;
};

// The bytes the next upload request carries: only files not yet in the media library are sent
export const getPendingUploadBytes = (uploads: MixedMedia[]) =>
    uploads.filter(isFileToUpload).reduce((sum, { data }) => sum + data.size, 0);

export const getUploadName = (url: string, type: UploadType.Document | UploadType.Weblink) => {
    if (type === UploadType.Weblink) return trimURL(url);
    const fragments = url.split('/');

    return fragments[fragments.length - 1];
};

export const sortMediaUpdates = (
    oldUploads: UploadedMedia<UploadType>[],
    media: MixedMedia[]
): {
    mediaToUpload: FileToUpload[];
    mediaToUpdate: UploadedMedia<UploadType.Image | UploadType.Document>[];
    mediaToDelete: UploadedMedia<UploadType.Image | UploadType.Document | UploadType.Video>[];
} => {
    const mediaToUpload = filterOnlyMediaToUpload(media).filter(isFileToUpload);

    const mediaToDelete = filterOnlyUploadedMedia(getNonIntersection(oldUploads, media)).filter(
        isUploadedFile
    );
    const filesInStrapi = filterOnlyUploadedMedia(media);

    // Find files that equal in id but changed in details to update them in STRAPI
    const mediaToUpdate = filesInStrapi
        .filter(
            (u) =>
                !mixedMediaIsLink(u) &&
                !!oldUploads.find((oldFile) => u.id === oldFile.id && u !== oldFile)
        )
        .filter(isUploadedImageOrDocument);

    return {
        mediaToUpload,
        mediaToDelete,
        mediaToUpdate
    };
};

export const renderFileSize = (size: number): string => {
    if (size < 1000) return `${size.toFixed(1)} KB`.replace('.', ',');
    else return `${(size / 1000).toFixed(1)} MB`.replace('.', ',');
};
