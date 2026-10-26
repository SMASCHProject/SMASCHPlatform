import { MAX_IMAGE_FILE_IN_BYTES } from '../../../../constants';
import { mockLogger, rFile } from '../../../tests';
import { RParentFolder, UploadPurpose } from '../../../types';
import { moveFiles } from '../../files/moveFiles';
import { upload } from '../../files/uploadFiles';
import { uploadImageToPostit } from './uploadImage';

/*
Upload type and size used to be checked in the browser only (StickyNote -> validateFile), and this
function ran in the browser too, calling the raw `upload` server action -- which anyone could call
with any file. A file the policy rejects must never reach the CMS.
*/

jest.mock('../../files/uploadFiles', () => ({ upload: jest.fn() }));
jest.mock('../../files/moveFiles', () => ({ moveFiles: jest.fn() }));

const mockedUpload = jest.mocked(upload);
const mockedMoveFiles = jest.mocked(moveFiles);

const image = (type: string, size?: number) => {
    const file = new File(['x'], 'image', { type });
    if (size !== undefined) Object.defineProperty(file, 'size', { value: size });
    return file;
};

const postitFormData = (file: File | string, ppDocumentId = 'pp-1') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('ppDocumentId', ppDocumentId);
    return formData;
};

beforeEach(() => {
    mockedUpload.mockResolvedValue({ files: [rFile({ id: 3 })], error: null });
    mockedMoveFiles.mockResolvedValue({
        files: [rFile({ id: 3, url: '/uploads/postit.png' })],
        error: null
    });
});

describe('uploadImageToPostit', () => {
    it('uploads an image and moves it into the protopractice folder', async () => {
        const png = image('image/png');

        await expect(uploadImageToPostit(postitFormData(png))).resolves.toBe('/uploads/postit.png');

        const sent = mockedUpload.mock.calls[0][0];
        expect(sent.getAll('files')).toEqual([png]);
        expect(mockedMoveFiles).toHaveBeenCalledWith({
            fileIds: [3],
            folderName: 'pp-1',
            parentFolderName: RParentFolder.PP_FOLDER
        });
    });

    it.each([
        ['an SVG', image('image/svg+xml')],
        ['an HTML file', image('text/html')],
        ['a file without a type', image('')],
        ['an image over 20 MB', image('image/png', MAX_IMAGE_FILE_IN_BYTES + 1)]
    ])('never sends %s to the CMS', async (_, file) => {
        await expect(uploadImageToPostit(postitFormData(file))).resolves.toBeUndefined();

        expect(mockedUpload).not.toHaveBeenCalled();
        expect(mockedMoveFiles).not.toHaveBeenCalled();
        expect(mockLogger().warn).toHaveBeenCalledWith(
            expect.objectContaining({
                ppDocumentId: 'pp-1',
                purpose: UploadPurpose.Postit,
                mimeType: file.type,
                size: file.size
            }),
            expect.any(String)
        );
    });

    it('rejects a string in place of the file', async () => {
        await expect(uploadImageToPostit(postitFormData('not-a-file'))).resolves.toBeUndefined();
        expect(mockedUpload).not.toHaveBeenCalled();
    });

    it('rejects any other file smuggled into the same FormData', async () => {
        const formData = postitFormData(image('image/png'));
        formData.append('extra', image('text/html'));

        await expect(uploadImageToPostit(formData)).resolves.toBeUndefined();
        expect(mockedUpload).not.toHaveBeenCalled();
    });

    it('rejects an upload without a protopractice documentId', async () => {
        await expect(uploadImageToPostit(postitFormData(image('image/png'), ''))).resolves.toBe(
            undefined
        );
        expect(mockedUpload).not.toHaveBeenCalled();
    });
});
