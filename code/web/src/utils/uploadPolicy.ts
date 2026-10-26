/*
Which files may be uploaded where. Shared by the upload controls (validateFile, the `accept`
attribute) and the upload server actions, so this module must stay pure: no browser APIs, no
server-only imports. The client check only spares the user a round trip -- the server actions are
the boundary, since they can be called with any FormData.

Deliberately not re-exported from the utils barrel: constants.ts imports that barrel, and this
module imports constants.ts.
*/
import { MAX_IMAGE_FILE_IN_BYTES, MAX_UPLOAD_PAYLOAD_IN_BYTES } from '../../constants';
import { FileUploadError, StrapiUploadFileField, UploadPurpose } from '../types/Upload';
import { FileType } from './file';

type UploadableFileType = Exclude<FileType, FileType.Link>;

type UploadRule = {
    fileTypes: UploadableFileType[];
    // Per file. The request as a whole is capped at MAX_UPLOAD_PAYLOAD_IN_BYTES by validateFile
    // on the client (FileUpload sums its pending files, one FileUpload = one request) and by
    // serverActions.bodySizeLimit (next.config.js) on the server.
    maxFileBytes: number;
};

const UPLOAD_POLICY: Record<UploadPurpose, UploadRule> = {
    [UploadPurpose.ProfilePicture]: {
        fileTypes: [FileType.Image],
        maxFileBytes: MAX_IMAGE_FILE_IN_BYTES
    },
    [UploadPurpose.Postit]: { fileTypes: [FileType.Image], maxFileBytes: MAX_IMAGE_FILE_IN_BYTES },
    [UploadPurpose.SchoolGallery]: {
        fileTypes: [FileType.Image],
        maxFileBytes: MAX_IMAGE_FILE_IN_BYTES
    },
    [UploadPurpose.SchoolMedia]: {
        fileTypes: [FileType.Image, FileType.Video],
        maxFileBytes: MAX_UPLOAD_PAYLOAD_IN_BYTES
    },
    [UploadPurpose.PostBoard]: {
        fileTypes: [FileType.Image, FileType.Video, FileType.Audio, FileType.Document],
        maxFileBytes: MAX_UPLOAD_PAYLOAD_IN_BYTES
    },
    [UploadPurpose.Video360]: {
        fileTypes: [FileType.Video],
        maxFileBytes: MAX_UPLOAD_PAYLOAD_IN_BYTES
    }
};

// Documents are listed one by one: a family wildcard would let `text/html` in through `text/*`.
const MIME_TYPES: Record<UploadableFileType, string[]> = {
    [FileType.Image]: ['image/*'],
    [FileType.Video]: ['video/*'],
    [FileType.Audio]: ['audio/*'],
    [FileType.Document]: [
        'application/pdf',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'text/plain',
        'text/csv'
    ]
};

/*
Rejected for every purpose, before any allowlist -- `image/svg+xml` would otherwise pass as
`image/*`. Uploads are served from the CMS origin, the same origin as the admin panel, so these
types would be stored XSS. Mirrored in smasch-cms (`security.deniedTypes` in config/plugins.js and
the allowlist of the `can-upload-file` policy) -- keep both in sync.
*/
const DENIED_MIME_TYPES = [
    'image/svg+xml',
    'text/html',
    'application/xhtml+xml',
    'text/xml',
    'application/xml',
    'text/javascript',
    'application/javascript'
];

/**
 * Exact match or a `family/*` wildcard, case-insensitive. Parameters (`; charset=utf-8`) do not
 * change the type. An empty type -- what browsers report for unknown files -- never matches.
 */
const matchesMimeType = (mimeType: string, patterns: string[]) => {
    const type = mimeType.split(';')[0].trim().toLowerCase();
    if (!type) return false;

    return patterns.some((pattern) => {
        const normalized = pattern.toLowerCase();
        if (!normalized.endsWith('/*')) return type === normalized;

        const family = normalized.slice(0, -1);
        return type.startsWith(family) && type.length > family.length;
    });
};

const getAllowedMimeTypes = (purpose: UploadPurpose) =>
    UPLOAD_POLICY[purpose].fileTypes.flatMap((fileType) => MIME_TYPES[fileType]);

const getMaxFileBytes = (purpose: UploadPurpose) => UPLOAD_POLICY[purpose].maxFileBytes;

/**
 * The type part of the policy alone. For images that are cropped before upload: the size only
 * counts once the crop is done, since the cropped file is what gets sent.
 */
const checkUploadableType = (
    mimeType: string,
    purpose: UploadPurpose
): FileUploadError.FILE_TYPE | undefined =>
    matchesMimeType(mimeType, DENIED_MIME_TYPES) ||
    !matchesMimeType(mimeType, getAllowedMimeTypes(purpose))
        ? FileUploadError.FILE_TYPE
        : undefined;

/**
 * Checks one file against the policy of its purpose. Only the declared type is known here; the
 * CMS additionally checks the type detected from the file content.
 */
const checkUploadable = (
    file: { type: string; size: number },
    purpose: UploadPurpose
): FileUploadError.FILE_TYPE | FileUploadError.FILE_SIZE | undefined => {
    const typeError = checkUploadableType(file.type, purpose);
    if (typeError) return typeError;

    if (file.size > getMaxFileBytes(purpose)) return FileUploadError.FILE_SIZE;

    return undefined;
};

/**
 * A school upload names its target field in the FormData (Strapi attaches the file there), so the
 * purpose follows from it. Anything that is not a school media field yields undefined.
 */
const getSchoolUploadPurpose = (field: unknown): UploadPurpose | undefined => {
    switch (field) {
        case StrapiUploadFileField.GalleryImage:
            return UploadPurpose.SchoolGallery;
        case StrapiUploadFileField.InterestsMedia:
        case StrapiUploadFileField.VisionMedia:
        case StrapiUploadFileField.MotivationMedia:
            return UploadPurpose.SchoolMedia;
        default:
            return undefined;
    }
};

export {
    DENIED_MIME_TYPES,
    matchesMimeType,
    getAllowedMimeTypes,
    getMaxFileBytes,
    checkUploadableType,
    checkUploadable,
    getSchoolUploadPurpose
};
