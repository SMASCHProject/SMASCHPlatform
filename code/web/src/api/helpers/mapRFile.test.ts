import { rFile } from '../../tests/fixtures';
import { UploadType } from '../../types/Upload';
import { mapRFile, mapRFiles, mapRImage, mapRImages } from './mapRFile';

// These map the raw Strapi upload (`RFile`) into the domain `UploadedMedia`: they derive the
// `UploadType` from the mime string, build the absolute URL from an env-selected base, and mint the
// `uniqueMediaId`. Two things bite here: the mime->type branching (a wrong branch hides a video or
// document) and the dev/prod URL base (a wrong base makes every media 404). Both are pinned below.

describe('mapRFile', () => {
    const OLD_ENV = process.env;

    beforeEach(() => {
        process.env = {
            ...OLD_ENV,
            APP_ENV: 'development',
            STRAPI_BASE_URL: 'http://localhost:1339',
            STRAPI_PRODUCTION_URL: 'https://cms.example.eu'
        };
    });

    afterAll(() => {
        process.env = OLD_ENV;
    });

    it('returns undefined for a missing file', () => {
        expect(mapRFile(undefined)).toBeUndefined();
        expect(mapRFile(null)).toBeUndefined();
    });

    it.each([
        ['image/png', UploadType.Image],
        ['image/jpeg', UploadType.Image],
        ['video/mp4', UploadType.Video],
        ['application/pdf', UploadType.Document],
        ['text/plain', UploadType.Document]
    ])('maps mime %s to %s', (mime, expected) => {
        expect(mapRFile(rFile({ mime }))?.type).toBe(expected);
    });

    it('derives uniqueMediaId from the type and documentId', () => {
        const mapped = mapRFile(rFile({ mime: 'video/mp4', documentId: 'doc-9' }));
        expect(mapped?.uniqueMediaId).toBe(`${UploadType.Video}_doc-9`);
    });

    it('falls back to undefined for absent alternativeText and caption', () => {
        const mapped = mapRFile(rFile({ alternativeText: null, caption: null }));
        expect(mapped?.description).toBeUndefined();
        expect(mapped?.source).toBeUndefined();
    });

    it('passes through alternativeText, caption and is360', () => {
        const mapped = mapRFile(rFile({ alternativeText: 'Alt', caption: 'Quelle', is360: true }));
        expect(mapped?.description).toBe('Alt');
        expect(mapped?.source).toBe('Quelle');
        expect(mapped?.is360).toBe(true);
    });

    it('builds the URL from STRAPI_BASE_URL in development', () => {
        expect(mapRFile(rFile({ url: '/uploads/x.png' }))?.url).toBe(
            'http://localhost:1339/uploads/x.png'
        );
    });

    it('builds the URL from STRAPI_PRODUCTION_URL outside development', () => {
        process.env.APP_ENV = 'production';
        expect(mapRFile(rFile({ url: '/uploads/x.png' }))?.url).toBe(
            'https://cms.example.eu/uploads/x.png'
        );
    });
});

describe('mapRFiles', () => {
    it('maps null and an empty array to an empty list', () => {
        expect(mapRFiles(null)).toEqual([]);
        expect(mapRFiles(undefined)).toEqual([]);
        expect(mapRFiles([])).toEqual([]);
    });

    it('maps a mixed list preserving order', () => {
        const mapped = mapRFiles([
            rFile({ id: 1, mime: 'image/png' }),
            rFile({ id: 2, mime: 'video/mp4' })
        ]);
        expect(mapped.map((m) => m.type)).toEqual([UploadType.Image, UploadType.Video]);
    });
});

describe('mapRImage', () => {
    it('returns undefined for a missing file', () => {
        expect(mapRImage(null)).toBeUndefined();
    });

    it('always yields the Image type regardless of mime', () => {
        const mapped = mapRImage(rFile({ mime: 'video/mp4', documentId: 'doc-3' }));
        expect(mapped?.type).toBe(UploadType.Image);
        expect(mapped?.uniqueMediaId).toBe(`${UploadType.Image}_doc-3`);
    });
});

describe('mapRImages', () => {
    it('maps null and an empty array to an empty list', () => {
        expect(mapRImages(null)).toEqual([]);
        expect(mapRImages([])).toEqual([]);
    });

    it('maps every item to an Image', () => {
        const mapped = mapRImages([rFile({ id: 1 }), rFile({ id: 2 })]);
        expect(mapped.map((m) => m.type)).toEqual([UploadType.Image, UploadType.Image]);
    });
});
