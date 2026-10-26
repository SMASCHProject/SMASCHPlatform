'use client';

// The CMS's sharp/libvips build has no HEVC decoder, so an iPhone/iPad HEIC (HEVC-coded) fails
// Strapi's server-side thumbnail generation -- the upload dies or the stored image is black.
// iOS Safari only sometimes converts camera photos to JPEG on pick, so we cannot
// rely on it. We decode HEIC to JPEG in the browser before it ever reaches the CMS.

import { isImage } from './file';

// The JPEG quality for HEIC conversion. 0.85 keeps camera photos visually intact at a sane size.
const HEIC_JPEG_QUALITY = 0.85;

/**
 * Returns a directly uploadable image File: HEIC/HEIF inputs are decoded to JPEG in the browser,
 * everything else is passed through untouched. Call this at every image-upload entry point before
 * validation/cropping/upload.
 */
export const ensureUploadableImage = async (file: File): Promise<File> => {
    // HEIC is always image/*; iOS sometimes hands over an extension-less capture with an empty
    // type. Bail out for anything else (video, PDF, audio) so the libheif WASM chunk stays
    // unfetched and isHeic never reads through a large non-image file.
    const couldBeHeic = isImage(file) || file.type === '';
    if (!couldBeHeic) return file;

    // Loaded lazily so the libheif WASM chunk is only fetched when a HEIC is actually encountered.
    const { isHeic, heicTo } = await import('heic-to/next');

    if (!(await isHeic(file))) return file;

    const jpegBlob = await heicTo({ blob: file, type: 'image/jpeg', quality: HEIC_JPEG_QUALITY });
    const jpegName = /\.hei[cf]$/i.test(file.name)
        ? file.name.replace(/\.hei[cf]$/i, '.jpg')
        : `${file.name}.jpg`;

    return new File([jpegBlob], jpegName, { type: 'image/jpeg' });
};
