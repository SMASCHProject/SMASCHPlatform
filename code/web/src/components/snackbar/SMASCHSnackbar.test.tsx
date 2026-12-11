import { act, fireEvent, renderWithProviders, screen, expectNoViolations } from '../../tests';
import { SMASCHSnackbar } from './SMASCHSnackbar';

// A thin MUI Snackbar wrapper behind 22 usages. The one piece of real logic is handleClose: a
// `clickaway` reason must be ignored so an accidental click elsewhere does not dismiss the message,
// while the close button and the 5s auto-hide do dismiss it. Cheap to test, wide blast radius.

describe('SMASCHSnackbar', () => {
    it('has no axe violations while open', async () => {
        const { container } = renderWithProviders(
            <SMASCHSnackbar isOpen toggleIsOpen={() => {}} message='Gespeichert' />
        );
        await expectNoViolations(container);
    });

    it('exposes an accessibly named close button', () => {
        renderWithProviders(
            <SMASCHSnackbar isOpen toggleIsOpen={() => {}} message='Gespeichert' />
        );
        expect(screen.getByRole('button', { name: 'Meldung schließen' })).toBeInTheDocument();
    });

    it('closes when the close button is clicked', () => {
        const toggleIsOpen = jest.fn();
        renderWithProviders(
            <SMASCHSnackbar isOpen toggleIsOpen={toggleIsOpen} message='Gespeichert' />
        );
        fireEvent.click(screen.getByRole('button', { name: 'Meldung schließen' }));
        expect(toggleIsOpen).toHaveBeenCalledWith(false);
    });

    it('ignores a clickaway so an outside click keeps it open', () => {
        const toggleIsOpen = jest.fn();
        renderWithProviders(
            <SMASCHSnackbar isOpen toggleIsOpen={toggleIsOpen} message='Gespeichert' />
        );
        fireEvent.click(document.body);
        expect(toggleIsOpen).not.toHaveBeenCalled();
    });

    it('auto-hides after 5 seconds', () => {
        jest.useFakeTimers();
        try {
            const toggleIsOpen = jest.fn();
            renderWithProviders(
                <SMASCHSnackbar isOpen toggleIsOpen={toggleIsOpen} message='Gespeichert' />
            );
            act(() => {
                jest.advanceTimersByTime(5000);
            });
            expect(toggleIsOpen).toHaveBeenCalledWith(false);
        } finally {
            jest.useRealTimers();
        }
    });
});
