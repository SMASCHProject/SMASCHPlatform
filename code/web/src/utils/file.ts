export enum FileType {
    Document = 'document',
    Image = 'image',
    Link = 'link',
    Video = 'video',
    Audio = 'audio'
}

export const isImage = (file: File | Blob) => {
    return file.type.includes('image');
};

export const isVideo = (file: File | Blob) => {
    return file.type.includes('video');
};

export const isLink = (data: File | Blob | string): data is string => {
    return typeof data === 'string';
};
