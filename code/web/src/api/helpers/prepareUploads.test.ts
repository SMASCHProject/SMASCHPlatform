import { prepareFormDataForUpload, makeFileInfo } from './prepareUploads';
import { FileToUpload, StrapiUploadFileField, StrapiUploadFileRef } from '../../types/Upload';
import { mockLogger } from '../../tests';

/*
Locks down the Strapi upload contract: the exact multipart field names
(`files`/`ref`/`refId`/`field`/`fileInfo`) the CMS upload endpoint requires, that `refId` is
always sent as a string even when the caller passes a numeric-looking id, that `fileInfo` is
valid JSON built via `makeFileInfo`, and that a failure while assembling the FormData is logged
(with the parentId) and rethrown rather than swallowed.
*/

const makeFile = (overrides: Partial<FileToUpload> = {}): FileToUpload => ({
    id: 1,
    name: 'photo.png',
    data: new File(['content'], 'photo.png', { type: 'image/png' }),
    ...overrides
});

const strapiInfo = {
    parentId: '42',
    collectionRef: StrapiUploadFileRef.School,
    fieldType: StrapiUploadFileField.GalleryImage
};

describe('makeFileInfo', () => {
    it('maps name, source and description to the Strapi fileInfo fields', () => {
        const upload = makeFile({ source: 'Max Mustermann', description: 'A nice picture' });

        expect(makeFileInfo(upload)).toEqual({
            name: 'photo.png',
            caption: 'Max Mustermann',
            alternativeText: 'A nice picture'
        });
    });

    it('falls back to empty strings when source and description are absent', () => {
        const upload = makeFile({ source: undefined, description: undefined });

        expect(makeFileInfo(upload)).toEqual({
            name: 'photo.png',
            caption: '',
            alternativeText: ''
        });
    });
});

describe('prepareFormDataForUpload', () => {
    it('builds one FormData per file with the exact Strapi field names', () => {
        const file = makeFile();

        const [formData] = prepareFormDataForUpload([file], strapiInfo);

        expect(formData.get('files')).toBe(file.data);
        expect(formData.get('ref')).toBe(StrapiUploadFileRef.School);
        expect(formData.get('refId')).toBe('42');
        expect(formData.get('field')).toBe(StrapiUploadFileField.GalleryImage);
    });

    it('coerces a non-string parentId to a string for refId', () => {
        const [formData] = prepareFormDataForUpload([makeFile()], {
            ...strapiInfo,
            parentId: 42 as unknown as string
        });

        expect(formData.get('refId')).toBe('42');
    });

    it('serializes fileInfo as JSON matching makeFileInfo', () => {
        const file = makeFile({ source: 'Max Mustermann', description: 'A nice picture' });

        const [formData] = prepareFormDataForUpload([file], strapiInfo);

        expect(JSON.parse(formData.get('fileInfo') as string)).toEqual(makeFileInfo(file));
    });

    it('returns one FormData entry per input file, in order', () => {
        const first = makeFile({ id: 1, name: 'first.png' });
        const second = makeFile({ id: 2, name: 'second.png' });

        const result = prepareFormDataForUpload([first, second], strapiInfo);

        expect(result).toHaveLength(2);
        expect(result[0].get('files')).toBe(first.data);
        expect(result[1].get('files')).toBe(second.data);
    });

    it('returns an empty array for an empty file list', () => {
        expect(prepareFormDataForUpload([], strapiInfo)).toEqual([]);
    });

    // A malformed upload (fileInfo that cannot be JSON-serialized) must not fail silently: the
    // failure is logged with the parentId so it is traceable in production, and rethrown so the
    // caller still sees the failure instead of an empty/partial FormData list.
    it('logs and rethrows when assembling the FormData fails', () => {
        const unserializable = makeFile({
            source: BigInt(10) as unknown as string
        });

        expect(() => prepareFormDataForUpload([unserializable], strapiInfo)).toThrow();

        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ err: expect.any(TypeError), parentId: strapiInfo.parentId }),
            'Could not prepare form data for upload'
        );
    });
});
