import { renderWithProviders, screen, userEvent, expectNoViolations } from '../../tests';
import { AllUploadTypes, UploadedMedia, UploadType } from '../../types/Upload';
import { MediaSlider } from './MediaSlider';

const image = (id: number, description?: string): UploadedMedia<AllUploadTypes> => ({
    id,
    documentId: `doc-${id}`,
    uniqueMediaId: `unique-${id}`,
    type: UploadType.Image,
    url: `https://example.org/${id}.jpg`,
    description
});

const renderSlider = (media: UploadedMedia<AllUploadTypes>[], initialIndex = 0) =>
    renderWithProviders(
        <MediaSlider open media={media} initialIndex={initialIndex} onClose={jest.fn()} />
    );

describe('MediaSlider', () => {
    it('has no axe violations', async () => {
        renderSlider([image(1, 'Ein Schulhof'), image(2, 'Eine Turnhalle')]);

        // Renders through a portal; scoped to the dialog rather than the body, which would drag in
        // axe's `region` rule.
        await expectNoViolations(screen.getByRole('dialog'));
    });

    /**
     * MUI's `Modal` sets no role of its own. The gallery has no visible heading to point
     * aria-labelledby at, so the name has to come from an aria-label.
     */
    it('is announced as a modal dialog with a name', () => {
        renderSlider([image(1)]);
        const dialog = screen.getByRole('dialog');

        expect(dialog.getAttribute('aria-modal')).toBe('true');
        expect(dialog.getAttribute('aria-label')).toBe('Mediengalerie');
    });

    /**
     * The project's first live region. Paging changes only the image while focus stays on the
     * arrow button, so there is nothing a screen reader would read out by itself. The region has
     * to be in the DOM from the mount on -- appearing together with its content leaves it silent.
     */
    it('announces the position through a live region that exists before it has news', () => {
        renderSlider([image(1), image(2), image(3)]);

        const region = screen.getByText('Element 1 von 3');
        expect(region.getAttribute('aria-live')).toBe('polite');
        expect(region.getAttribute('aria-atomic')).toBe('true');
    });

    it('updates the announced position when paging', async () => {
        renderSlider([image(1), image(2), image(3)]);

        await userEvent.click(screen.getByRole('button', { name: 'Nächstes Element' }));

        expect(screen.getByText('Element 2 von 3')).not.toBeNull();
    });

    it('omits the live region for a single item -- there is no position to announce', () => {
        renderSlider([image(1)]);

        expect(screen.queryByText(/Element \d+ von/)).toBeNull();
    });

    it('names the paging controls and disables them at the ends', () => {
        renderSlider([image(1), image(2)]);

        const previous = screen.getByRole('button', { name: 'Vorheriges Element' });
        const next = screen.getByRole('button', { name: 'Nächstes Element' });

        expect((previous as HTMLButtonElement).disabled).toBe(true);
        expect((next as HTMLButtonElement).disabled).toBe(false);
    });

    /**
     * Without this button the gallery could only be closed by clicking the backdrop or pressing
     * Escape -- with VoiceOver on a touch device, not at all. It also takes the initial focus,
     * which the dialog pattern requires; MUI would otherwise focus the container.
     */
    it('offers a named close button that takes the initial focus', () => {
        renderSlider([image(1)]);

        const close = screen.getByRole('button', { name: 'Galerie schließen' });
        expect(document.activeElement).toBe(close);
    });

    /**
     * The alt text used to fall back to the image URL, which screen readers read out character by
     * character. An empty alt is better than that -- but note what it costs: an image with an
     * empty alt is decorative by definition, so without a description the gallery's main image
     * drops out of the accessibility tree entirely (its role becomes `presentation`, which is why
     * this cannot be queried by role). A missing description is a gap in the CMS, and one that
     * leaves screen reader users with nothing but the paging controls.
     */
    it('never falls back to the URL for the alt text', () => {
        renderSlider([image(1)]);

        // Rendered through a portal, so the render container does not hold it.
        const alt = document.querySelector('img')?.getAttribute('alt');
        expect(alt).toBe('');
        expect(screen.queryByRole('img')).toBeNull();
    });

    it('uses the description as the alt text when there is one', () => {
        renderSlider([image(1, 'Ein Schulhof')]);

        expect(screen.getByRole('img').getAttribute('alt')).toBe('Ein Schulhof');
    });
});
