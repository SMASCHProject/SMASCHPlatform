import { rFile } from '../../../tests';
import { moveFiles } from '../../files/moveFiles';
import { upload } from '../../files/uploadFiles';
import { uploadFilesToPostBoard } from './uploadFiles';

/*
The post board allows documents, and the old family-only MIME check let `text/html` through as
`text/*`. The caller pairs the returned urls with its is360 flags by index, so the order matters.
*/

jest.mock('../../files/uploadFiles', () => ({ upload: jest.fn() }));
jest.mock('../../files/moveFiles', () => ({ moveFiles: jest.fn() }));

const mockedUpload = jest.mocked(upload);
const mockedMoveFiles = jest.mocked(moveFiles);

const postFormData = (...types: string[]) => {
    const formData = new FormData();
    formData.append('ppDocumentId', 'pp-1');
    types.forEach((type, i) => formData.append('files', new File(['x'], `file-${i}`, { type })));
    return formData;
};

describe('uploadFilesToPostBoard', () => {
    it('returns the urls in the order the files were sent', async () => {
        mockedUpload.mockResolvedValue({
            files: [rFile({ id: 1 }), rFile({ id: 2 })],
            error: null
        });
        mockedMoveFiles.mockResolvedValue({
            files: [rFile({ id: 1, url: '/a.pdf' }), rFile({ id: 2, url: '/b.mp4' })],
            error: null
        });

        await expect(
            uploadFilesToPostBoard(postFormData('application/pdf', 'video/mp4'))
        ).resolves.toEqual(['/a.pdf', '/b.mp4']);
        expect(mockedUpload.mock.calls[0][0].getAll('files')).toHaveLength(2);
    });

    it('uploads nothing if one of the files is HTML', async () => {
        await expect(
            uploadFilesToPostBoard(postFormData('application/pdf', 'text/html'))
        ).resolves.toBeUndefined();

        expect(mockedUpload).not.toHaveBeenCalled();
        expect(mockedMoveFiles).not.toHaveBeenCalled();
    });
});
