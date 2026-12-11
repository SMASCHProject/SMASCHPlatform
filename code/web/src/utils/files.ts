'use client';
import { Dispatch, SetStateAction } from 'react';
import { MAX_UPLOAD_PAYLOAD_IN_BYTES } from '../../constants';
import { FileUploadError, UploadedMedia, UploadPurpose, UploadType } from '../types/Upload';
import { isImage } from './file';
import { checkUploadable } from './uploadPolicy';

const testImage = (img: Blob | File) =>
    new Promise<boolean>((resolve) => {
        const tester = new Image();
        tester.onerror = () => resolve(false);
        tester.onload = () => resolve(true);
        tester.src = URL.createObjectURL(img);
    });

// A Blob for cropped images: the crop result is what gets uploaded, so that is what is checked
export const validateFile = async (
    file: Blob,
    currentFilesTotalSize: number,
    purpose: UploadPurpose,
    setErrorMessage: Dispatch<SetStateAction<FileUploadError | undefined>>
) => {
    // check if image itself has an error
    const isWithoutError = isImage(file) ? await testImage(file) : true;
    // type and per-file size, the same check the upload server actions run
    const policyError = checkUploadable(file, purpose);
    const isTotalSizeOk = currentFilesTotalSize + file.size <= MAX_UPLOAD_PAYLOAD_IN_BYTES;

    // Only one message can be shown; a broken image wins over the policy, the policy over the total
    if (!isWithoutError) setErrorMessage(FileUploadError.IMAGE_ERROR);
    else if (policyError) setErrorMessage(policyError);
    else if (!isTotalSizeOk) setErrorMessage(FileUploadError.FILE_SIZE);
    else return true;

    return false;
};

const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg'];
const videoExtensions = ['mp4', 'mov', 'avi', 'wmv', 'flv'];
const audioExtensions = ['mp3', 'wav', 'ogg', 'aac', 'flac', 'm4a'];
const fileExtensions = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'];

export const uploadIsImageOrVideo = (media: string) => {
    const extension = media.split('.').pop()?.toLowerCase();
    if (extension === undefined) return false;
    if (imageExtensions.includes(extension)) {
        return true;
    } else return videoExtensions.includes(extension);
};

export const isAudioUrl = (media: string) => {
    const extension = media.split('.').pop()?.toLowerCase();
    if (extension === undefined) return false;
    return audioExtensions.includes(extension);
};

export const isWebLink = (media: string) => {
    const extension = media.split('.').pop()?.toLowerCase();
    if (extension === undefined) return false;
    if (imageExtensions.includes(extension)) {
        return false;
    } else if (videoExtensions.includes(extension)) {
        return false;
    } else if (audioExtensions.includes(extension)) {
        return false;
    } else if (fileExtensions.includes(extension)) {
        return false;
    } else {
        return true;
    }
};

export const urlIsImage = (media: string) => {
    const extension = media.split('.').pop()?.toLowerCase();
    if (extension === undefined) return false;
    return imageExtensions.includes(extension);
};

export type GalleryMedia = UploadedMedia<
    UploadType.Image | UploadType.Weblink | UploadType.Video | UploadType.Audio
>;
