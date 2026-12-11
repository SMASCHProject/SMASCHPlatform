import { MAX_IMAGE_FILE_IN_BYTES, MAX_UPLOAD_PAYLOAD_IN_BYTES } from '../../constants';
import { FileUploadError, StrapiUploadFileField, UploadPurpose } from '../types/Upload';
import {
    checkUploadable,
    DENIED_MIME_TYPES,
    getAllowedMimeTypes,
    getSchoolUploadPurpose,
    matchesMimeType
} from './uploadPolicy';

/*
The previous check compared only the MIME family (`mimetype.includes(file.type.split('/')[0])`):
an allowed `application/pdf` let every `application/*` through, `text/*` let `text/html` through,
and `image/*` let SVG through. Uploads are served from the CMS origin, so the last two were stored
XSS. This module is now the one check both the upload controls and the server actions run.
*/

const file = (type: string, size = 1024) => ({ type, size });

describe('matchesMimeType', () => {
    it('matches exactly or by family wildcard', () => {
        expect(matchesMimeType('application/pdf', ['application/pdf'])).toBe(true);
        expect(matchesMimeType('image/png', ['image/*'])).toBe(true);
        expect(matchesMimeType('application/zip', ['application/pdf'])).toBe(false);
        expect(matchesMimeType('video/mp4', ['image/*'])).toBe(false);
    });

    it('does not treat a shared prefix as the family', () => {
        expect(matchesMimeType('imagex/png', ['image/*'])).toBe(false);
        expect(matchesMimeType('image/', ['image/*'])).toBe(false);
    });

    it('ignores case and parameters', () => {
        expect(matchesMimeType('Text/Plain; charset=utf-8', ['text/plain'])).toBe(true);
        expect(matchesMimeType('IMAGE/PNG', ['image/*'])).toBe(true);
    });

    it('never matches an empty type', () => {
        expect(matchesMimeType('', ['image/*'])).toBe(false);
        expect(matchesMimeType(' ; charset=utf-8', ['text/plain'])).toBe(false);
    });
});

describe('checkUploadable', () => {
    it.each(DENIED_MIME_TYPES)('rejects the denied type %s for every purpose', (type) => {
        Object.values(UploadPurpose).forEach((purpose) => {
            expect(checkUploadable(file(type), purpose)).toBe(FileUploadError.FILE_TYPE);
        });
    });

    it('lets the deny list win over image/*', () => {
        expect(getAllowedMimeTypes(UploadPurpose.Postit)).toContain('image/*');
        expect(checkUploadable(file('image/svg+xml'), UploadPurpose.Postit)).toBe(
            FileUploadError.FILE_TYPE
        );
        expect(checkUploadable(file('image/SVG+XML; charset=utf-8'), UploadPurpose.Postit)).toBe(
            FileUploadError.FILE_TYPE
        );
    });

    it('rejects text/html for the post board, which allows plain text documents', () => {
        expect(checkUploadable(file('text/plain'), UploadPurpose.PostBoard)).toBeUndefined();
        expect(checkUploadable(file('text/html'), UploadPurpose.PostBoard)).toBe(
            FileUploadError.FILE_TYPE
        );
    });

    it('rejects an application type the post board does not list', () => {
        expect(checkUploadable(file('application/pdf'), UploadPurpose.PostBoard)).toBeUndefined();
        expect(checkUploadable(file('application/x-msdownload'), UploadPurpose.PostBoard)).toBe(
            FileUploadError.FILE_TYPE
        );
    });

    it('rejects a file without a type', () => {
        expect(checkUploadable(file(''), UploadPurpose.PostBoard)).toBe(FileUploadError.FILE_TYPE);
    });

    it.each([
        [UploadPurpose.ProfilePicture, 'image/jpeg', 'video/mp4'],
        [UploadPurpose.Postit, 'image/png', 'application/pdf'],
        [UploadPurpose.SchoolGallery, 'image/webp', 'video/mp4'],
        [UploadPurpose.SchoolMedia, 'video/mp4', 'audio/mpeg'],
        [UploadPurpose.PostBoard, 'audio/mpeg', 'application/zip'],
        [UploadPurpose.Video360, 'video/quicktime', 'image/png']
    ])('%s allows %s but not %s', (purpose, allowed, rejected) => {
        expect(checkUploadable(file(allowed), purpose)).toBeUndefined();
        expect(checkUploadable(file(rejected), purpose)).toBe(FileUploadError.FILE_TYPE);
    });

    // The school media fields used to be configured as `[FileType.Image || FileType.Video]`,
    // which evaluates to images only
    it('allows images and videos for the school media fields', () => {
        expect(getAllowedMimeTypes(UploadPurpose.SchoolMedia)).toEqual(['image/*', 'video/*']);
    });

    it.each([UploadPurpose.ProfilePicture, UploadPurpose.Postit, UploadPurpose.SchoolGallery])(
        'caps a single %s at 20 MB',
        (purpose) => {
            expect(checkUploadable(file('image/png', MAX_IMAGE_FILE_IN_BYTES), purpose)).toBe(
                undefined
            );
            expect(checkUploadable(file('image/png', MAX_IMAGE_FILE_IN_BYTES + 1), purpose)).toBe(
                FileUploadError.FILE_SIZE
            );
        }
    );

    it.each([UploadPurpose.SchoolMedia, UploadPurpose.PostBoard, UploadPurpose.Video360])(
        'caps a single %s file at the request limit',
        (purpose) => {
            const video = (size: number) => file('video/mp4', size);
            expect(checkUploadable(video(MAX_UPLOAD_PAYLOAD_IN_BYTES), purpose)).toBeUndefined();
            expect(checkUploadable(video(MAX_UPLOAD_PAYLOAD_IN_BYTES + 1), purpose)).toBe(
                FileUploadError.FILE_SIZE
            );
        }
    );

    it('reports the type before the size', () => {
        expect(
            checkUploadable(
                file('text/html', MAX_UPLOAD_PAYLOAD_IN_BYTES + 1),
                UploadPurpose.Postit
            )
        ).toBe(FileUploadError.FILE_TYPE);
    });
});

describe('getSchoolUploadPurpose', () => {
    it.each([
        [StrapiUploadFileField.GalleryImage, UploadPurpose.SchoolGallery],
        [StrapiUploadFileField.InterestsMedia, UploadPurpose.SchoolMedia],
        [StrapiUploadFileField.VisionMedia, UploadPurpose.SchoolMedia],
        [StrapiUploadFileField.MotivationMedia, UploadPurpose.SchoolMedia]
    ])('maps the field %s to %s', (field, purpose) => {
        expect(getSchoolUploadPurpose(field)).toBe(purpose);
    });

    it.each([StrapiUploadFileField.ProfilePicture, 'unknownField', '', null, 'toString'])(
        'yields no purpose for %p',
        (field) => {
            expect(getSchoolUploadPurpose(field)).toBeUndefined();
        }
    );
});
