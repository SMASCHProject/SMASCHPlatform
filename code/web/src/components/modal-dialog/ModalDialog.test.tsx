import { renderWithProviders, screen, expectNoViolations } from '../../tests';
import { ModalDialog } from './ModalDialog';

const renderDialog = () =>
    renderWithProviders(
        <ModalDialog open title='Schule löschen' onClose={jest.fn()} onSubmit={jest.fn()}>
            <p>Soll die Schule wirklich gelöscht werden?</p>
        </ModalDialog>
    );

describe('ModalDialog', () => {
    it('has no axe violations', async () => {
        renderDialog();

        // Renders through a portal, so the render container is empty. Scoped to the dialog rather
        // than to the body, which would drag in axe's `region` rule.
        await expectNoViolations(screen.getByRole('dialog'));
    });

    /**
     * MUI's `Modal` brings the focus trap and Escape handling but sets no role of its own, so
     * without the explicit one no screen reader announces a dialog at all -- the content just
     * appears somewhere in the page.
     */
    it('is announced as a modal dialog', () => {
        renderDialog();
        const dialog = screen.getByRole('dialog');

        expect(dialog.getAttribute('aria-modal')).toBe('true');
    });

    /**
     * The title names the dialog and starts its heading outline at h2 -- dialogs begin a new
     * level rather than continuing the page's. Both hang on the generated id matching.
     */
    it('takes its name from the title, which is an h2', () => {
        renderDialog();

        const heading = screen.getByRole('heading', { level: 2, name: 'Schule löschen' });
        expect(screen.getByRole('dialog').getAttribute('aria-labelledby')).toBe(
            heading.getAttribute('id')
        );
    });
});
