import { renderWithProviders, screen, userEvent, expectNoViolations } from '../../../tests';
import { StepDetails } from '../types';
import { ModalStepper } from './ModalStepper';

/**
 * Regression coverage for `onChangeStep`: `LinearStepper` fires it with the *clicked* step's
 * index, whatever it is -- clicking the progress dot for a step three ahead calls it with
 * `activeStep + 3`. `ModalStepper.onChangeStep` is the guard that turns that into `onNextStep` /
 * `onPreviousStep` only when the click lands on an adjacent step; without it, clicking ahead in
 * the stepper would silently skip validation on the steps in between.
 */

const steps: StepDetails[] = [
    { label: 'Erster Schritt', content: <div>Inhalt 1</div> },
    { label: 'Zweiter Schritt', content: <div>Inhalt 2</div> },
    { label: 'Dritter Schritt', content: <div>Inhalt 3</div> },
    { label: 'Vierter Schritt', content: <div>Inhalt 4</div> }
];

const renderModalStepper = (props: Partial<React.ComponentProps<typeof ModalStepper>> = {}) => {
    const onClose = jest.fn();
    const onNextStep = jest.fn();
    const onPreviousStep = jest.fn();

    const utils = renderWithProviders(
        <ModalStepper
            open
            title='Schule anlegen'
            steps={steps}
            activeStep={1}
            onClose={onClose}
            onNextStep={onNextStep}
            onPreviousStep={onPreviousStep}
            {...props}
        />
    );

    return { ...utils, onClose, onNextStep, onPreviousStep };
};

describe('ModalStepper', () => {
    describe('step change', () => {
        it('advances only when the clicked step is the very next one', async () => {
            const { onNextStep, onPreviousStep } = renderModalStepper({ activeStep: 1 });

            await userEvent.click(screen.getByText('Dritter Schritt'));

            expect(onNextStep).toHaveBeenCalledTimes(1);
            expect(onPreviousStep).not.toHaveBeenCalled();
            await expectNoViolations(screen.getByRole('dialog'));
        });

        it('goes back only when the clicked step is the immediately preceding one', async () => {
            const { onNextStep, onPreviousStep } = renderModalStepper({ activeStep: 1 });

            await userEvent.click(screen.getByText('Erster Schritt'));

            expect(onPreviousStep).toHaveBeenCalledTimes(1);
            expect(onNextStep).not.toHaveBeenCalled();
            await expectNoViolations(screen.getByRole('dialog'));
        });

        it('ignores a click on a step that is not adjacent to the active one', async () => {
            const { onNextStep, onPreviousStep } = renderModalStepper({ activeStep: 1 });

            // Two steps ahead of the active one -- a real jump, not a next/previous click.
            await userEvent.click(screen.getByText('Vierter Schritt'));

            expect(onNextStep).not.toHaveBeenCalled();
            expect(onPreviousStep).not.toHaveBeenCalled();
            await expectNoViolations(screen.getByRole('dialog'));
        });
    });

    describe('first and last step branches', () => {
        it('hides the back button on the first step', async () => {
            renderModalStepper({ activeStep: 0 });

            expect(screen.queryByRole('button', { name: 'Zurück' })).toBeNull();
            expect(screen.getByRole('button', { name: 'Weiter' })).not.toBeNull();
            await expectNoViolations(screen.getByRole('dialog'));
        });

        it('shows the back button and a "continue" label on a middle step', async () => {
            renderModalStepper({ activeStep: 1 });

            expect(screen.getByRole('button', { name: 'Zurück' })).not.toBeNull();
            expect(screen.getByRole('button', { name: 'Weiter' })).not.toBeNull();
            await expectNoViolations(screen.getByRole('dialog'));
        });

        it('shows the back button and the default submit label on the last step', async () => {
            renderModalStepper({ activeStep: steps.length - 1 });

            expect(screen.getByRole('button', { name: 'Zurück' })).not.toBeNull();
            expect(screen.getByRole('button', { name: 'Absenden' })).not.toBeNull();
            expect(screen.queryByRole('button', { name: 'Weiter' })).toBeNull();
            await expectNoViolations(screen.getByRole('dialog'));
        });

        it('uses a custom submitText over the default submit label on the last step', async () => {
            renderModalStepper({ activeStep: steps.length - 1, submitText: 'Schule speichern' });

            expect(screen.getByRole('button', { name: 'Schule speichern' })).not.toBeNull();
            expect(screen.queryByRole('button', { name: 'Absenden' })).toBeNull();
            await expectNoViolations(screen.getByRole('dialog'));
        });
    });

    /**
     * MUI's `Modal` brings the focus trap and Escape handling but sets no role of its own, so
     * without the explicit one no screen reader announces a dialog -- see `ModalDialog.test.tsx`.
     */
    it('is announced as a modal dialog', async () => {
        renderModalStepper();
        const dialog = screen.getByRole('dialog');

        expect(dialog.getAttribute('aria-modal')).toBe('true');
        await expectNoViolations(dialog);
    });

    /**
     * The title names the dialog and starts its heading outline at h2 -- dialogs begin a new
     * level rather than continuing the page's. Both hang on the `useId`-generated id matching.
     */
    it('takes its name from the title, which is an h2', async () => {
        renderModalStepper({ title: 'Schule anlegen' });

        const heading = screen.getByRole('heading', { level: 2, name: 'Schule anlegen' });
        const dialog = screen.getByRole('dialog');
        expect(dialog.getAttribute('aria-labelledby')).toBe(heading.getAttribute('id'));
        await expectNoViolations(dialog);
    });

    /**
     * Clicks anywhere inside the modal -- including the backdrop -- must not bubble past it.
     * Without `stopPropagation`, a modal opened from inside a clickable ancestor (e.g. a card
     * using `LinkOverlay`) would re-trigger that ancestor's own click handler.
     */
    it('stops a backdrop click from propagating past the modal', async () => {
        const parentClick = jest.fn();
        const onClose = jest.fn();
        renderWithProviders(
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- stand-in for a real clickable ancestor (e.g. a LinkOverlay card), only its onClick matters here
            <div onClick={parentClick}>
                <ModalStepper
                    open
                    title='Schule anlegen'
                    steps={steps}
                    activeStep={1}
                    onClose={onClose}
                />
            </div>
        );

        // MuiBackdrop-root is a stable MUI global class, used here because the backdrop exposes
        // no queryable role of its own -- there is no accessible way to target it instead.
        const backdrop = document.querySelector('.MuiBackdrop-root') as HTMLElement;
        expect(backdrop).not.toBeNull();

        await userEvent.click(backdrop);

        expect(parentClick).not.toHaveBeenCalled();
        await expectNoViolations(screen.getByRole('dialog'));
    });
});
