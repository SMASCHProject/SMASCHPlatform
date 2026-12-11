import { MAX_IMAGE_FILE_IN_BYTES } from '../../../constants';
import { mockLogger } from '../../tests';
import { RParentFolder, StrapiUploadFileField } from '../../types';
import { uploadFiles } from '../files/uploadFiles';
import { uploadSchoolImages } from './uploadSchoolImages';

/*
School uploads forward their FormData to the CMS as is, and the `field` inside it decides where the
file lands -- so it also decides which limits apply. The purpose is derived from that field on the
server; a field that is not a school media field is rejected outright.
*/

jest.mock('../files/uploadFiles', () => ({ uploadFiles: jest.fn() }));

const mockedUploadFiles = jest.mocked(uploadFiles);

const schoolFormData = (field: string, type: string, size?: number) => {
    const file = new File(['x'], 'media', { type });
    if (size !== undefined) Object.defineProperty(file, 'size', { value: size });

    const formData = new FormData();
    formData.append('files', file);
    formData.append('field', field);
    return formData;
};

beforeEach(() => {
    mockedUploadFiles.mockResolvedValue([]);
});

describe('uploadSchoolImages', () => {
    it('uploads gallery images into the school folder', async () => {
        const media = [schoolFormData(StrapiUploadFileField.GalleryImage, 'image/png')];

        await expect(uploadSchoolImages(media, 'school-1')).resolves.toEqual({
            success: true,
            error: null
        });
        expect(mockedUploadFiles).toHaveBeenCalledWith('school-1', RParentFolder.SCHOOLS, media);
    });

    it('accepts a video for the interests media but not for the gallery', async () => {
        await uploadSchoolImages(
            [schoolFormData(StrapiUploadFileField.InterestsMedia, 'video/mp4')],
            'school-1'
        );
        expect(mockedUploadFiles).toHaveBeenCalledTimes(1);

        const result = await uploadSchoolImages(
            [schoolFormData(StrapiUploadFileField.GalleryImage, 'video/mp4')],
            'school-1'
        );
        expect(result.success).toBe(false);
        expect(mockedUploadFiles).toHaveBeenCalledTimes(1);
    });

    it('applies the 20 MB image limit to the gallery only', async () => {
        const size = MAX_IMAGE_FILE_IN_BYTES + 1;

        await uploadSchoolImages(
            [schoolFormData(StrapiUploadFileField.VisionMedia, 'image/png', size)],
            'school-1'
        );
        expect(mockedUploadFiles).toHaveBeenCalledTimes(1);

        await uploadSchoolImages(
            [schoolFormData(StrapiUploadFileField.GalleryImage, 'image/png', size)],
            'school-1'
        );
        expect(mockedUploadFiles).toHaveBeenCalledTimes(1);
    });

    it('rejects the whole batch if one file fails, before anything is uploaded', async () => {
        const result = await uploadSchoolImages(
            [
                schoolFormData(StrapiUploadFileField.GalleryImage, 'image/png'),
                schoolFormData(StrapiUploadFileField.GalleryImage, 'image/svg+xml')
            ],
            'school-1'
        );

        expect(result.success).toBe(false);
        expect(mockedUploadFiles).not.toHaveBeenCalled();
    });

    it.each([StrapiUploadFileField.ProfilePicture, 'unknownField'])(
        'rejects the field %s',
        async (field) => {
            const result = await uploadSchoolImages(
                [schoolFormData(field, 'image/png')],
                'school-1'
            );

            expect(result.success).toBe(false);
            expect(mockedUploadFiles).not.toHaveBeenCalled();
            expect(mockLogger().warn).toHaveBeenCalledWith(
                expect.objectContaining({ schoolId: 'school-1', field }),
                expect.any(String)
            );
        }
    );
});
