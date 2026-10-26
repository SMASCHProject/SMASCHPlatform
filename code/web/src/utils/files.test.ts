import { MAX_IMAGE_FILE_IN_BYTES, MAX_UPLOAD_PAYLOAD_IN_BYTES } from '../../constants';
import { FileUploadError, UploadPurpose } from '../types/Upload';
import { isAudioUrl, isWebLink, uploadIsImageOrVideo, urlIsImage, validateFile } from './files';

// These four all classify a media URL by its trailing extension (case-insensitively) — the
// classification PostBoardPost.tsx relies on to render a post-board item as an image, a video
// player, an audio player, or a generic external link. All four share the same
// `.split('.').pop()?.toLowerCase()` extraction and therefore the same failure mode: a query
// string after the extension (`photo.jpg?w=200`) makes the "extension" become `jpg?w=200`, which
// matches none of the category lists — an image/video/audio URL with a query string silently
// falls through `isWebLink`'s catch-all `true` instead of being recognised as media. Locked down
// below as documented current behaviour (see report) rather than fixed here.

describe('uploadIsImageOrVideo', () => {
    it.each(['photo.jpg', 'photo.jpeg', 'photo.png', 'photo.gif', 'photo.bmp', 'photo.svg'])(
        'recognises the image extension in %s',
        (media) => {
            expect(uploadIsImageOrVideo(media)).toBe(true);
        }
    );

    it.each(['clip.mp4', 'clip.mov', 'clip.avi', 'clip.wmv', 'clip.flv'])(
        'recognises the video extension in %s',
        (media) => {
            expect(uploadIsImageOrVideo(media)).toBe(true);
        }
    );

    it.each(['song.mp3', 'doc.pdf', 'doc.docx', 'https://example.com'])(
        'rejects a non-image/video media: %s',
        (media) => {
            expect(uploadIsImageOrVideo(media)).toBe(false);
        }
    );

    it('is case-insensitive on the extension', () => {
        expect(uploadIsImageOrVideo('PHOTO.JPG')).toBe(true);
        expect(uploadIsImageOrVideo('CLIP.MP4')).toBe(true);
    });

    it('returns false for a media string with no dot at all', () => {
        // No dot means `.split('.').pop()` just returns the whole string, which then fails
        // every category check below — not the `extension === undefined` guard, which is
        // effectively unreachable for a string argument (see isWebLink's equivalent test).
        expect(uploadIsImageOrVideo('no-dot-here')).toBe(false);
    });

    it('does not recognise an image extension followed by a query string', () => {
        // Documents current behaviour: the "extension" becomes `jpg?w=200`, which matches
        // nothing. See the file-level comment.
        expect(uploadIsImageOrVideo('https://example.com/photo.jpg?w=200')).toBe(false);
    });
});

describe('isAudioUrl', () => {
    it.each(['song.mp3', 'song.wav', 'song.ogg', 'song.aac', 'song.flac', 'song.m4a'])(
        'recognises the audio extension in %s',
        (media) => {
            expect(isAudioUrl(media)).toBe(true);
        }
    );

    it.each(['photo.jpg', 'clip.mp4', 'doc.pdf', 'https://example.com'])(
        'rejects a non-audio media: %s',
        (media) => {
            expect(isAudioUrl(media)).toBe(false);
        }
    );

    it('returns false for a media string with no dot at all', () => {
        expect(isAudioUrl('no-dot-here')).toBe(false);
    });
});

describe('urlIsImage', () => {
    it.each(['photo.jpg', 'photo.jpeg', 'photo.png', 'photo.gif', 'photo.bmp', 'photo.svg'])(
        'recognises the image extension in %s',
        (media) => {
            expect(urlIsImage(media)).toBe(true);
        }
    );

    it.each(['clip.mp4', 'song.mp3', 'doc.pdf', 'https://example.com'])(
        'rejects a non-image media: %s',
        (media) => {
            expect(urlIsImage(media)).toBe(false);
        }
    );

    it('returns false for a media string with no dot at all', () => {
        expect(urlIsImage('no-dot-here')).toBe(false);
    });

    it('does not recognise an image extension followed by a query string', () => {
        expect(urlIsImage('https://example.com/photo.jpg?w=200')).toBe(false);
    });
});

describe('isWebLink', () => {
    it.each(['photo.jpg', 'photo.png'])('rejects an image url: %s', (media) => {
        expect(isWebLink(media)).toBe(false);
    });

    it.each(['clip.mp4', 'clip.mov'])('rejects a video url: %s', (media) => {
        expect(isWebLink(media)).toBe(false);
    });

    it.each(['song.mp3', 'song.wav'])('rejects an audio url: %s', (media) => {
        expect(isWebLink(media)).toBe(false);
    });

    it.each(['doc.pdf', 'doc.docx', 'sheet.xlsx', 'slides.pptx'])(
        'rejects a document url: %s',
        (media) => {
            expect(isWebLink(media)).toBe(false);
        }
    );

    it.each(['https://example.com/article', 'https://example.com/article.html'])(
        'falls through to true for an unrecognised extension: %s',
        (media) => {
            expect(isWebLink(media)).toBe(true);
        }
    );

    it('falls through to true for a media string with no dot at all', () => {
        // `'x'.split('.').pop()` is always a defined string for non-empty input (never
        // `undefined`) — the `extension === undefined` guard in isWebLink is effectively
        // unreachable for a string argument. A dot-less string just lands in the catch-all
        // `else` branch like any other unrecognised extension.
        expect(isWebLink('no-dot-here')).toBe(true);
    });

    it('falls through to true (not recognised as an image) when an image extension is followed by a query string', () => {
        // Same quirk as uploadIsImageOrVideo/urlIsImage: `photo.jpg?w=200` is classified as a
        // generic web link rather than an image, because the "extension" includes the query
        // string. See the file-level comment.
        expect(isWebLink('https://example.com/photo.jpg?w=200')).toBe(true);
    });

    it('is case-insensitive on the extension', () => {
        expect(isWebLink('DOC.PDF')).toBe(false);
    });
});

// `validateFile` used to call `setErrorMessage` once per failed check, so the last failing check won
// by accident. It now sets exactly one message, in the order the user should see it: a broken
// image, then the upload policy of the purpose (type, then per-file size), then the request total.
// The policy itself is covered in uploadPolicy.test.ts; these cases only pin how validateFile
// combines it with the decode check and the total.
describe('validateFile', () => {
    const makeFile = (name: string, type: string, sizeInBytes = 1024) =>
        new File([new Uint8Array(sizeInBytes)], name, { type });

    // Avoids allocating the real number of bytes for the size-limit cases
    const withSize = (file: File, size: number) => {
        Object.defineProperty(file, 'size', { value: size });
        return file;
    };

    // testImage() (files.ts) drives a `new Image()` through `onload`/`onerror` after setting
    // `src` to `URL.createObjectURL(file)`. jsdom implements neither realistically, so the image
    // branch needs a local stub — scoped to this describe block only, restored afterwards.
    type ImageOutcome = 'success' | 'error';
    let imageOutcome: ImageOutcome = 'success';
    let originalImage: typeof Image;
    let originalCreateObjectURL: typeof URL.createObjectURL;

    class StubImage {
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        set src(_value: string) {
            queueMicrotask(() => {
                if (imageOutcome === 'success') {
                    this.onload?.();
                } else {
                    this.onerror?.();
                }
            });
        }
    }

    beforeAll(() => {
        originalImage = global.Image;
        originalCreateObjectURL = URL.createObjectURL;
        // @ts-expect-error - minimal stub, only `src`/`onload`/`onerror` are used by testImage()
        global.Image = StubImage;
        URL.createObjectURL = jest.fn(() => 'blob:mock-url');
    });

    afterAll(() => {
        global.Image = originalImage;
        URL.createObjectURL = originalCreateObjectURL;
    });

    afterEach(() => {
        imageOutcome = 'success';
    });

    it('rejects a file whose type the purpose does not allow', async () => {
        const setErrorMessage = jest.fn();

        const isValid = await validateFile(
            makeFile('report.pdf', 'application/pdf'),
            0,
            UploadPurpose.Postit,
            setErrorMessage
        );

        expect(isValid).toBe(false);
        expect(setErrorMessage).toHaveBeenCalledTimes(1);
        expect(setErrorMessage).toHaveBeenCalledWith(FileUploadError.FILE_TYPE);
    });

    it('rejects an image over the per-file limit of its purpose', async () => {
        const setErrorMessage = jest.fn();
        const file = withSize(makeFile('photo.png', 'image/png'), MAX_IMAGE_FILE_IN_BYTES + 1);

        const isValid = await validateFile(file, 0, UploadPurpose.Postit, setErrorMessage);

        expect(isValid).toBe(false);
        expect(setErrorMessage).toHaveBeenCalledWith(FileUploadError.FILE_SIZE);
    });

    it('rejects when the cumulative size exceeds the request limit', async () => {
        const setErrorMessage = jest.fn();

        const isValid = await validateFile(
            makeFile('report.pdf', 'application/pdf', 10),
            MAX_UPLOAD_PAYLOAD_IN_BYTES,
            UploadPurpose.PostBoard,
            setErrorMessage
        );

        expect(isValid).toBe(false);
        expect(setErrorMessage).toHaveBeenCalledTimes(1);
        expect(setErrorMessage).toHaveBeenCalledWith(FileUploadError.FILE_SIZE);
    });

    it('accepts a valid non-image file within the policy and the request limit', async () => {
        const setErrorMessage = jest.fn();

        const isValid = await validateFile(
            makeFile('report.pdf', 'application/pdf'),
            0,
            UploadPurpose.PostBoard,
            setErrorMessage
        );

        expect(isValid).toBe(true);
        expect(setErrorMessage).not.toHaveBeenCalled();
    });

    it('shows FILE_TYPE, not FILE_SIZE, when both fail', async () => {
        const setErrorMessage = jest.fn();

        const isValid = await validateFile(
            makeFile('report.pdf', 'application/pdf'),
            MAX_UPLOAD_PAYLOAD_IN_BYTES,
            UploadPurpose.Postit,
            setErrorMessage
        );

        expect(isValid).toBe(false);
        expect(setErrorMessage).toHaveBeenCalledTimes(1);
        expect(setErrorMessage).toHaveBeenCalledWith(FileUploadError.FILE_TYPE);
    });

    it('shows IMAGE_ERROR when the image does not decode, whatever else fails', async () => {
        imageOutcome = 'error';
        const setErrorMessage = jest.fn();

        const isValid = await validateFile(
            makeFile('photo.png', 'image/png'),
            MAX_UPLOAD_PAYLOAD_IN_BYTES,
            UploadPurpose.Video360,
            setErrorMessage
        );

        expect(isValid).toBe(false);
        expect(setErrorMessage).toHaveBeenCalledTimes(1);
        expect(setErrorMessage).toHaveBeenCalledWith(FileUploadError.IMAGE_ERROR);
    });

    it('accepts a valid image file that decodes successfully', async () => {
        const setErrorMessage = jest.fn();

        const isValid = await validateFile(
            makeFile('photo.png', 'image/png'),
            0,
            UploadPurpose.Postit,
            setErrorMessage
        );

        expect(isValid).toBe(true);
        expect(setErrorMessage).not.toHaveBeenCalled();
    });
});
