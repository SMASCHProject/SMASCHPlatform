import { RFile } from '../remote/upload';

enum StrapiUploadFileRef {
    User = 'plugin::users-permissions.user',
    School = 'api::school.school'
}

enum StrapiUploadFileField {
    ProfilePicture = 'profilePicture',
    GalleryImage = 'galleryImages',
    InterestsMedia = 'interestsMedia',
    VisionMedia = 'visionMedia',
    MotivationMedia = 'motivationMedia'
}

type InternalFile = RFile;

enum UploadType {
    Image = 'image',
    Document = 'document',
    Weblink = 'weblink',
    Video = 'video',
    Audio = 'audio'
}

type AllUploadTypes =
    | UploadType.Image
    | UploadType.Document
    | UploadType.Video
    | UploadType.Weblink
    | UploadType.Audio;

type UploadedMedia<T extends UploadType> = {
    id: number;
    documentId: string;
    // We need to create a unique id for this type on our own, because links and files can possibly have the same id.
    uniqueMediaId: string;
    type: T;
    name?: string;
    url: string;
    description?: string;
    source?: string;
    size?: number;
    is360?: boolean;
};

enum FileUploadError {
    FILE_SIZE = 'filesize_error',
    FILE_TYPE = 'filetype_error',
    IMAGE_ERROR = 'image_render_error',
    IMAGE_CROP = 'file_error',
    UPLOAD_ERROR = 'upload_error'
}

/*
What an upload is for. Each purpose maps to its allowed file types and per-file size limit in
src/utils/uploadPolicy.ts. Server actions derive it themselves and never accept it from the client.
*/
enum UploadPurpose {
    ProfilePicture = 'profilePicture',
    Postit = 'postit',
    SchoolGallery = 'schoolGallery',
    SchoolMedia = 'schoolMedia',
    PostBoard = 'postBoard',
    Video360 = 'video360'
}

type FileToUpload = {
    id: number;
    name: string;
    data: Blob | File;
    description?: string;
    source?: string;
    is360?: boolean;
};

type LinkToUpload = {
    id: number;
    data: string;
    description?: string;
    source?: string;
};

type MediaToUpload = FileToUpload | LinkToUpload;

type MixedMedia = MediaToUpload | UploadedMedia<AllUploadTypes>;

export type {
    InternalFile,
    UploadedMedia,
    FileToUpload,
    LinkToUpload,
    MediaToUpload,
    AllUploadTypes,
    MixedMedia
};

export { StrapiUploadFileRef, StrapiUploadFileField, UploadType, FileUploadError, UploadPurpose };
