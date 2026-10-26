import { MixedMedia, UploadPurpose } from '../../types/Upload';
import { validateFile } from '../../utils/files';
import { renderWithProviders, screen, userEvent, waitFor, expectNoViolations } from '../../tests';
import { FileUpload } from './FileUpload';

// The largest logic component: it routes a picked image into the crop flow but a non-image straight
// to validation+add, validates and dedups link uploads, and hides its inputs once maxFileCount is
// reached. CropModal (canvas) and validateFile (async, reads real File internals) are stubbed so
// the branching itself is what these tests exercise.

const croppedImage = new Blob(['cropped'], { type: 'image/png' });

jest.mock('./CropModal', () => ({
    __esModule: true,
    Aspect: {},
    CropModal: (props: { open: boolean; title: string; onSave: (blob: Blob) => void }) =>
        props.open ? (
            <div data-testid='crop-modal'>
                {props.title}
                <button onClick={() => props.onSave(croppedImage)}>crop</button>
            </div>
        ) : null
}));

jest.mock('../../utils/files', () => ({
    ...jest.requireActual('../../utils/files'),
    validateFile: jest.fn()
}));
const mockValidateFile = jest.mocked(validateFile);

beforeAll(() => {
    global.URL.createObjectURL = jest.fn(() => 'blob:preview');
});

beforeEach(() => {
    mockValidateFile.mockResolvedValue(true);
});

const setup = (props: Partial<React.ComponentProps<typeof FileUpload>> = {}) => {
    const updateUploads = jest.fn();
    const updateHasError = jest.fn();
    const utils = renderWithProviders(
        <FileUpload
            updateUploads={updateUploads}
            updateHasError={updateHasError}
            purpose={UploadPurpose.PostBoard}
            {...props}
        />
    );
    return { ...utils, updateUploads, updateHasError };
};

const fileInput = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;

describe('FileUpload', () => {
    it('has no axe violations', async () => {
        const { container } = setup({ withLinkUpload: true });
        await expectNoViolations(container);
    });

    // Regression guard: the add-link button lives in slotProps.input, not the deprecated
    // InputProps. Passed as InputProps it was silently dropped, because SMASCHTextField sets
    // slotProps.input and MUI 6 lets slotProps win -- links could then only be added via Enter.
    it('renders the add-link button and adds a valid link with it', async () => {
        const { updateUploads } = setup({ withLinkUpload: true });
        await userEvent.type(screen.getByLabelText('URL'), 'https://example.com');
        await userEvent.click(screen.getByRole('button', { name: 'Link hinzufügen' }));
        expect(updateUploads).toHaveBeenCalledWith([
            expect.objectContaining({ data: 'https://example.com' })
        ]);
    });

    it('also adds a link on Enter', async () => {
        const { updateUploads } = setup({ withLinkUpload: true });
        await userEvent.type(screen.getByLabelText('URL'), 'https://example.com{Enter}');
        expect(updateUploads).toHaveBeenCalledWith([
            expect.objectContaining({ data: 'https://example.com' })
        ]);
    });

    it('rejects an invalid link and flags the error', async () => {
        const { updateUploads, updateHasError } = setup({ withLinkUpload: true });
        await userEvent.type(screen.getByLabelText('URL'), 'not-a-url');
        await userEvent.click(screen.getByRole('button', { name: 'Link hinzufügen' }));
        expect(updateHasError).toHaveBeenCalledWith(true);
        expect(updateUploads).not.toHaveBeenCalled();
    });

    it('does not add a duplicate link', async () => {
        const existing: MixedMedia = { id: 1, data: 'https://example.com' } as MixedMedia;
        const { updateUploads } = setup({ withLinkUpload: true, uploads: [existing] });
        await userEvent.type(screen.getByLabelText('URL'), 'https://example.com');
        await userEvent.click(screen.getByRole('button', { name: 'Link hinzufügen' }));
        expect(updateUploads).not.toHaveBeenCalled();
    });

    it('sends a non-image straight to validation and adds it', async () => {
        const { updateUploads } = setup();
        const pdf = new File(['x'], 'report.pdf', { type: 'application/pdf' });
        await userEvent.upload(fileInput(), pdf);

        await waitFor(() => expect(mockValidateFile).toHaveBeenCalled());
        expect(updateUploads).toHaveBeenCalledWith([
            expect.objectContaining({ name: 'report.pdf', data: pdf })
        ]);
    });

    it('routes an image into the crop flow instead of adding it directly', async () => {
        const { updateUploads } = setup({ withCropping: true });
        const png = new File(['x'], 'photo.png', { type: 'image/png' });
        await userEvent.upload(fileInput(), png);

        expect(await screen.findByTestId('crop-modal')).toBeInTheDocument();
        expect(updateUploads).not.toHaveBeenCalled();
    });

    // The cropped file is what gets uploaded, and re-encoding can make it larger than the source
    it('validates the cropped image, not the picked one, and adds it', async () => {
        const { updateUploads } = setup({ withCropping: true });
        await userEvent.upload(fileInput(), new File(['x'], 'photo.png', { type: 'image/png' }));
        await userEvent.click(await screen.findByRole('button', { name: 'crop' }));

        await waitFor(() =>
            expect(mockValidateFile).toHaveBeenCalledWith(
                croppedImage,
                0,
                UploadPurpose.PostBoard,
                expect.any(Function)
            )
        );
        expect(updateUploads).toHaveBeenCalledWith([
            expect.objectContaining({ name: 'photo.png', data: croppedImage })
        ]);
    });

    // A drop bypasses the `accept` attribute, so the type is checked before the crop modal opens
    it('does not open the crop modal for an image type the purpose rejects', async () => {
        setup({ withCropping: true, purpose: UploadPurpose.SchoolGallery });
        const svg = new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' });
        await userEvent.upload(fileInput(), svg, { applyAccept: false });

        expect(await screen.findByRole('alert')).toBeInTheDocument();
        expect(screen.queryByTestId('crop-modal')).toBeNull();
    });

    // All pending files of one FileUpload go out in one request
    it('passes the size of the files already pending as the request total', async () => {
        const pending: MixedMedia = {
            id: 1,
            name: 'a.pdf',
            data: new File(['12345'], 'a.pdf', { type: 'application/pdf' })
        } as MixedMedia;
        setup({ uploads: [pending] });
        await userEvent.upload(fileInput(), new File(['x'], 'b.pdf', { type: 'application/pdf' }));

        await waitFor(() =>
            expect(mockValidateFile).toHaveBeenCalledWith(
                expect.any(File),
                5,
                UploadPurpose.PostBoard,
                expect.any(Function)
            )
        );
    });

    // The school media fields once passed `[FileType.Image || FileType.Video]`, i.e. images only,
    // and the document list offered `text/*`, which includes text/html
    it('derives the accepted types from the purpose', () => {
        setup({ purpose: UploadPurpose.SchoolMedia });
        expect(fileInput()).toHaveAttribute('accept', 'image/*,video/*');
    });

    it('hides the inputs once the max file count is reached', () => {
        const existing: MixedMedia = { id: 1, data: 'https://example.com' } as MixedMedia;
        setup({ withLinkUpload: true, maxFileCount: 1, uploads: [existing] });
        expect(screen.queryByLabelText('URL')).toBeNull();
        expect(screen.queryByRole('button', { name: 'Datei hochladen' })).toBeNull();
    });

    it('saves the description entered in the file-info modal', async () => {
        const upload: MixedMedia = {
            id: 5,
            name: 'report.pdf',
            data: new File(['x'], 'report.pdf', { type: 'application/pdf' })
        } as MixedMedia;
        const { updateUploads } = setup({ uploads: [upload], withDescription: true });

        await userEvent.click(screen.getByRole('button', { name: 'Beschreibung hinzufügen' }));
        await userEvent.type(screen.getByLabelText('Beschreibung hinzufügen'), 'Neue Beschreibung');
        await userEvent.click(screen.getByRole('button', { name: 'Speichern' }));

        expect(updateUploads).toHaveBeenCalledWith([
            expect.objectContaining({ id: 5, description: 'Neue Beschreibung' })
        ]);
    });
});
