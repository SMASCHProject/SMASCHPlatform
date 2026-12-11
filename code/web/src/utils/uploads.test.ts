import { FileToUpload, LinkToUpload, MixedMedia, UploadType, UploadedMedia } from '../types/Upload';
import {
    getMixedMediaFileSize,
    getPendingUploadBytes,
    getUploadName,
    isFileToUpload,
    isUploadedMedia,
    mixedMediaIsLink,
    renderFileSize,
    sortMediaUpdates
} from './uploads';

// File-persistence diffing + display helpers. The subtle one is sortMediaUpdates: it buckets media
// into upload / update / delete, and an *edited* existing file is detected by reference inequality
// (`u !== oldFile`) rather than by id -- a shared id with a different object means "changed". A
// regression here silently fails to persist edits or deletes files the user kept.

const uploaded = (
    overrides: Partial<UploadedMedia<UploadType>> = {}
): UploadedMedia<UploadType> => ({
    id: 1,
    documentId: 'doc-1',
    uniqueMediaId: 'image_doc-1',
    type: UploadType.Image,
    url: 'http://cms/uploads/x.png',
    ...overrides
});

const fileToUpload = (overrides: Partial<FileToUpload> = {}): FileToUpload => ({
    id: 10,
    name: 'new.png',
    data: new Blob(['xyz']),
    ...overrides
});

const linkToUpload = (overrides: Partial<LinkToUpload> = {}): LinkToUpload => ({
    id: 20,
    data: 'https://example.com',
    ...overrides
});

describe('type guards', () => {
    it('isUploadedMedia keys off uniqueMediaId', () => {
        expect(isUploadedMedia(uploaded())).toBe(true);
        expect(isUploadedMedia(fileToUpload())).toBe(false);
    });

    it('isFileToUpload accepts a Blob/File payload only', () => {
        expect(isFileToUpload(fileToUpload())).toBe(true);
        expect(isFileToUpload(linkToUpload())).toBe(false);
        expect(isFileToUpload(uploaded())).toBe(false);
    });

    it('mixedMediaIsLink covers both a Weblink upload and a raw link', () => {
        expect(mixedMediaIsLink(uploaded({ type: UploadType.Weblink }))).toBe(true);
        expect(mixedMediaIsLink(uploaded({ type: UploadType.Image }))).toBe(false);
        expect(mixedMediaIsLink(linkToUpload())).toBe(true);
        expect(mixedMediaIsLink(fileToUpload())).toBe(false);
    });
});

describe('getMixedMediaFileSize', () => {
    it('reads size from an uploaded media, the Blob for a file, and 0 for a link', () => {
        expect(getMixedMediaFileSize(uploaded({ size: 42 }))).toBe(42);
        expect(getMixedMediaFileSize(uploaded({ size: undefined }))).toBe(0);
        expect(getMixedMediaFileSize(fileToUpload({ data: new Blob(['abc']) }))).toBe(3);
        expect(getMixedMediaFileSize(linkToUpload())).toBe(0);
    });
});

describe('getUploadName', () => {
    it('trims scheme and www for a weblink', () => {
        expect(getUploadName('https://www.example.com/page', UploadType.Weblink)).toBe(
            'example.com/page'
        );
    });

    it('takes the last path fragment for a document', () => {
        expect(getUploadName('http://cms/uploads/report.pdf', UploadType.Document)).toBe(
            'report.pdf'
        );
    });
});

describe('renderFileSize', () => {
    it.each([
        [12, '12,0 KB'],
        [999, '999,0 KB'],
        [1000, '1,0 MB'],
        [1500, '1,5 MB']
    ])('%d -> %s', (size, expected) => {
        expect(renderFileSize(size)).toBe(expected);
    });
});

describe('sortMediaUpdates', () => {
    it('buckets a new file into mediaToUpload', () => {
        const newFile = fileToUpload();
        const { mediaToUpload } = sortMediaUpdates([], [newFile]);
        expect(mediaToUpload).toEqual([newFile]);
    });

    it('buckets a removed file into mediaToDelete', () => {
        const kept = uploaded({ id: 1 });
        const removed = uploaded({ id: 2, uniqueMediaId: 'image_doc-2' });
        const { mediaToDelete } = sortMediaUpdates([kept, removed], [kept]);
        expect(mediaToDelete.map((m) => m.id)).toEqual([2]);
    });

    // School interests/vision/motivation media can be videos; filtered out, a removed video
    // stayed in the media library and came back after the next refresh
    it('buckets a removed video into mediaToDelete', () => {
        const video = uploaded({ id: 3, type: UploadType.Video, uniqueMediaId: 'video_doc-3' });
        const { mediaToDelete } = sortMediaUpdates([video], []);
        expect(mediaToDelete.map((m) => m.id)).toEqual([3]);
    });

    it('never deletes a weblink', () => {
        const link = uploaded({ id: 4, type: UploadType.Weblink, uniqueMediaId: 'link_doc-4' });
        expect(sortMediaUpdates([link], []).mediaToDelete).toEqual([]);
    });

    it('detects an edited file (same id, different reference) as mediaToUpdate', () => {
        const oldFile = uploaded({ id: 1, description: 'old' });
        const edited = uploaded({ id: 1, description: 'new' });
        const media: MixedMedia[] = [edited];
        const { mediaToUpdate, mediaToDelete } = sortMediaUpdates([oldFile], media);
        expect(mediaToUpdate.map((m) => m.description)).toEqual(['new']);
        expect(mediaToDelete).toEqual([]);
    });

    it('does not update an unchanged file (same reference)', () => {
        const file = uploaded({ id: 1 });
        const { mediaToUpdate } = sortMediaUpdates([file], [file]);
        expect(mediaToUpdate).toEqual([]);
    });
});

describe('getPendingUploadBytes', () => {
    it('sums only the files that still have to be sent', () => {
        const media: MixedMedia[] = [
            fileToUpload({ id: 1, data: new Blob(['abc']) }),
            fileToUpload({ id: 2, data: new Blob(['de']) }),
            uploaded({ size: 999 }),
            linkToUpload()
        ];
        expect(getPendingUploadBytes(media)).toBe(5);
    });
});
