import { MixedMedia, UploadType } from '../../types/Upload';
import { renderWithProviders, screen, userEvent, expectNoViolations } from '../../tests';
import { FileList } from './FileList';

// The list under the upload box. It discriminates the three media shapes (raw link, freshly picked
// file, already-uploaded media) to render the right name/size, shows the 360 checkbox for videos
// only, and switches the info affordance between an icon button (info already present) and a text
// button (nothing to edit yet). Every row exposes a named remove control.

const link: MixedMedia = { id: 1, data: 'https://example.com' } as MixedMedia;
const doc: MixedMedia = {
    id: 2,
    name: 'report.pdf',
    data: new Blob(['x'], { type: 'application/pdf' })
} as MixedMedia;
const video: MixedMedia = {
    id: 3,
    name: 'clip.mp4',
    data: new Blob(['xy'], { type: 'video/mp4' })
} as MixedMedia;
const uploadedWithDescription: MixedMedia = {
    id: 4,
    documentId: 'doc-4',
    uniqueMediaId: 'image_doc-4',
    type: UploadType.Image,
    name: 'image.png',
    url: 'http://cms/image.png',
    description: 'Ein Bild'
} as MixedMedia;

const renderList = (props: Partial<React.ComponentProps<typeof FileList>> = {}) =>
    renderWithProviders(
        <FileList
            uploads={[link, doc]}
            withDescription={false}
            withSource={false}
            onEditFileInfo={jest.fn()}
            onRemoveItem={jest.fn()}
            {...props}
        />
    );

describe('FileList', () => {
    it('has no axe violations', async () => {
        const { container } = renderList({ uploads: [doc], withDescription: true });
        await expectNoViolations(container);
    });

    it('renders a link and a file with its size differently', () => {
        renderList();
        expect(screen.getByText('https://example.com')).toBeInTheDocument();
        expect(screen.getByText('report.pdf')).toBeInTheDocument();
        expect(screen.getByText('1 Bytes')).toBeInTheDocument();
    });

    it('shows the 360 checkbox for a video only', () => {
        renderList({ uploads: [doc, video], onToggle360: jest.fn() });
        expect(
            screen.getByRole('checkbox', { name: 'clip.mp4 als 360°-Video markieren' })
        ).toBeInTheDocument();
        expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    });

    it('toggles 360 for the video', async () => {
        const onToggle360 = jest.fn();
        renderList({ uploads: [video], onToggle360 });
        await userEvent.click(screen.getByRole('checkbox'));
        expect(onToggle360).toHaveBeenCalledWith(3);
    });

    it('offers a text button to add info when none exists yet', async () => {
        const onEditFileInfo = jest.fn();
        renderList({ uploads: [doc], withDescription: true, onEditFileInfo });
        await userEvent.click(screen.getByRole('button', { name: 'Beschreibung hinzufügen' }));
        expect(onEditFileInfo).toHaveBeenCalledWith(2);
    });

    it('offers an icon button to edit info when it already exists', () => {
        renderList({ uploads: [uploadedWithDescription], withDescription: true });
        expect(
            screen.getByRole('button', {
                name: 'Beschreibung und Quelle von image.png bearbeiten'
            })
        ).toBeInTheDocument();
    });

    it('exposes a named remove control per row and reports the id', async () => {
        const onRemoveItem = jest.fn();
        renderList({ uploads: [link], onRemoveItem });
        await userEvent.click(
            screen.getByRole('button', { name: 'https://example.com entfernen' })
        );
        expect(onRemoveItem).toHaveBeenCalledWith(1);
    });
});
