import { deleteFile } from '../../../api/files/deleteFiles';
import { updateSchool } from '../../../api/schools/updateSchool';
import { uploadSchoolImages } from '../../../api/schools/uploadSchoolImages';
import { renderWithProviders, school, screen, userEvent, waitFor } from '../../../tests';
import { UploadedMedia, UploadType } from '../../../types';
import { EditSchoolModal } from './EditSchoolModal';

/*
The form for the three Interests-step media fields was once seeded from the wrong school field
(visionMedia from interestsMedia). Saving then saw the school's real vision media as removed and
deleted it from the CMS without the user touching it.
*/

jest.mock('../../../api/files/deleteFiles', () => ({
    deleteFile: jest.fn(),
    deleteFiles: jest.fn()
}));
jest.mock('../../../api/schools/updateSchool', () => ({ updateSchool: jest.fn() }));
jest.mock('../../../api/schools/uploadSchoolImages', () => ({ uploadSchoolImages: jest.fn() }));
jest.mock('../../../utils/translate', () => ({
    ...jest.requireActual('../../../utils/translate'),
    setLanguageForUGC: jest.fn(async (ugc) => ugc)
}));

const media = (id: number): UploadedMedia<UploadType.Image> => ({
    id,
    documentId: `media-${id}`,
    uniqueMediaId: `media-${id}`,
    type: UploadType.Image,
    url: `/uploads/${id}.png`
});

it('does not delete untouched interests, vision or motivation media on save', async () => {
    jest.mocked(deleteFile).mockResolvedValue({ error: null } as never);
    jest.mocked(updateSchool).mockResolvedValue({ success: true } as never);
    const user = userEvent.setup();

    renderWithProviders(
        <EditSchoolModal
            isOpen
            close={jest.fn()}
            onSaved={jest.fn()}
            school={school({
                interestsMedia: media(1),
                visionMedia: media(2),
                motivationMedia: media(3)
            })}
        />
    );

    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    await user.click(screen.getByRole('button', { name: 'Speichern' }));

    await waitFor(() => expect(updateSchool).toHaveBeenCalled());
    expect(deleteFile).not.toHaveBeenCalled();
});

/*
Replacing a single media means removing the old one and adding a new file. The old file used to be
deleted whatever happened to the upload, so a rejected replacement left the field empty. The
result is reported through onSaved, because the modal and everything in it unmount on close.
*/
it('keeps the old interests media when its replacement is rejected, and reports it', async () => {
    jest.mocked(deleteFile).mockResolvedValue({ error: null } as never);
    jest.mocked(updateSchool).mockResolvedValue({ success: true } as never);
    jest.mocked(uploadSchoolImages).mockResolvedValue({ success: false, error: 'Upload rejected' });
    const onSaved = jest.fn();
    const user = userEvent.setup();

    renderWithProviders(
        <EditSchoolModal
            isOpen
            close={jest.fn()}
            onSaved={onSaved}
            school={school({ interestsMedia: { ...media(1), name: 'old.png' } })}
        />
    );

    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    await user.click(screen.getByRole('button', { name: 'old.png entfernen' }));
    const [interestsInput] = document.querySelectorAll<HTMLInputElement>('input[type="file"]');
    await user.upload(interestsInput, new File(['x'], 'new.mp4', { type: 'video/mp4' }));
    await user.click(screen.getByRole('button', { name: 'Speichern' }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith(false));
    expect(uploadSchoolImages).toHaveBeenCalled();
    expect(deleteFile).not.toHaveBeenCalled();
});
