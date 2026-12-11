import { expectNoViolations, renderWithProviders, screen } from '../../../tests';
import { LinearStepper } from './LinearStepper';

const steps = [
    { label: 'Erster Schritt', content: <div>Inhalt 1</div> },
    { label: 'Zweiter Schritt', content: <div>Inhalt 2</div> },
    { label: 'Dritter Schritt', content: <div>Inhalt 3</div> }
];

const renderStepper = (activeStep: number, hideButtons = true) =>
    renderWithProviders(
        <LinearStepper activeStep={activeStep} steps={steps} hideButtons={hideButtons} />
    );

describe('LinearStepper', () => {
    /**
     * The stepper used to carry `role='navigation'`. That is a landmark, so the progress indicator
     * of a dialog showed up next to the real navigation in the side bar.
     */
    it('is not a navigation landmark', () => {
        renderStepper(1);
        expect(screen.queryByRole('navigation')).toBeNull();
    });

    it('exposes the steps as a named group', () => {
        renderStepper(1);
        expect(screen.getByRole('group', { name: 'Fortschritt' })).not.toBeNull();
    });

    /**
     * MUI marks the active step visually only. Without aria-current a screen reader reads every
     * step alike and never says which one you are on.
     */
    it('marks exactly the active step with aria-current', () => {
        const { container } = renderStepper(1);

        const marked = container.querySelectorAll('[aria-current="step"]');
        expect(marked).toHaveLength(1);
        expect(marked[0].textContent).toContain('Zweiter Schritt');
    });

    it('names its buttons from the visible label, without the word "Button"', () => {
        // hideButtons is hardcoded by ModalStepper, so this branch is only reachable directly --
        // the labels there used to read "back Button" and, without submitButtonLabel,
        // "undefined Button".
        renderStepper(0, false);

        expect(screen.getByRole('button', { name: 'Zurück' })).not.toBeNull();
        expect(screen.getByRole('button', { name: 'Weiter' })).not.toBeNull();
        expect(screen.queryByRole('button', { name: /Button/ })).toBeNull();
        expect(screen.queryByRole('button', { name: /undefined/ })).toBeNull();
    });

    // With the buttons shown: ModalStepper always hides them, so this is the only place the
    // button variant gets an axe run.
    it('has no axe violations', async () => {
        const { container } = renderStepper(1, false);
        await expectNoViolations(container);
    });
});
