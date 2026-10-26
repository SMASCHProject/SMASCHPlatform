/**
 * Regression coverage for SliderDots: MUI's MobileStepper does not disable its prev/next
 * controls at the bounds by itself -- Slider wires that in by hand (`activeStep === 0` /
 * `activeStep === stepCount - 1`). A mistake in that wiring would let a user "scroll" past the
 * first or last slide via the buttons, or leave a control disabled forever / never disabled.
 */
import { expectNoViolations, renderWithProviders, screen, userEvent } from '../../tests';
import SliderDots from './SliderDots';

const renderDots = (activeStep: number, stepCount: number) => {
    const handleNext = jest.fn();
    const handleBack = jest.fn();
    const utils = renderWithProviders(
        <SliderDots
            activeStep={activeStep}
            stepCount={stepCount}
            handleNext={handleNext}
            handleBack={handleBack}
        />
    );
    return { ...utils, handleNext, handleBack };
};

describe('SliderDots', () => {
    it('disables "back" and keeps "next" enabled on the first step', () => {
        renderDots(0, 4);

        expect(screen.getByRole('button', { name: 'Vorheriger Ausschnitt' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Nächster Ausschnitt' })).toBeEnabled();
    });

    it('disables "next" and keeps "back" enabled on the last step', () => {
        renderDots(3, 4);

        expect(screen.getByRole('button', { name: 'Nächster Ausschnitt' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Vorheriger Ausschnitt' })).toBeEnabled();
    });

    it('enables both controls on a step in the middle', () => {
        renderDots(1, 4);

        expect(screen.getByRole('button', { name: 'Vorheriger Ausschnitt' })).toBeEnabled();
        expect(screen.getByRole('button', { name: 'Nächster Ausschnitt' })).toBeEnabled();
    });

    it('disables both controls when there is a single step -- activeStep is first and last at once', () => {
        renderDots(0, 1);

        expect(screen.getByRole('button', { name: 'Vorheriger Ausschnitt' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Nächster Ausschnitt' })).toBeDisabled();
    });

    it('calls the matching handler when an enabled control is activated', async () => {
        const user = userEvent.setup();
        const { handleNext, handleBack } = renderDots(1, 4);

        await user.click(screen.getByRole('button', { name: 'Nächster Ausschnitt' }));
        await user.click(screen.getByRole('button', { name: 'Vorheriger Ausschnitt' }));

        expect(handleNext).toHaveBeenCalledTimes(1);
        expect(handleBack).toHaveBeenCalledTimes(1);
    });

    it('renders exactly one dot per element', () => {
        // MUI's MobileStepper `dots` variant carries no accessible role or name per dot -- the
        // stable surface here is `MuiMobileStepper-dot`, MUI's own stable public per-dot class
        // (see MobileStepperClasses), not an implementation detail we invented for the test.
        // Note this component's own stylesheet (styles.ts) never styles this singular class --
        // it styles the plural `.MuiMobileStepper-dots` container and `.MuiMobileStepper-dotActive`.
        const { container } = renderDots(0, 5);

        expect(container.querySelectorAll('.MuiMobileStepper-dot')).toHaveLength(5);
    });

    it('has no accessibility violations', async () => {
        const { container } = renderDots(1, 4);

        await expectNoViolations(container);
    });
});
