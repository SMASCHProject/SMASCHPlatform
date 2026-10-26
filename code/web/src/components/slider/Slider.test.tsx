/**
 * Locks down: Slider renders nothing (no dead wrapper markup) when it has no elements, the
 * `showDots` memo that decides whether SliderDots renders at all, and the touch-scroll listener
 * that keeps `activeStep` in sync with the user's physical scroll position on touch devices.
 *
 * jsdom has no layout: `getBoundingClientRect`/ResizeObserver report 0 (see
 * `useComponentSize`/`docs/de/10-entwicklung/testen.md`), so `containerSize.width` never becomes
 * non-zero here. That means the "dots hidden because the content already fits the container"
 * branch of `showDots` cannot be told apart from "dots hidden because jsdom can't measure" in
 * this environment -- both hit the same `!containerSize.width` early return. What *is* real
 * regression coverage: passing `totalElementsWidth` always hides the dots under jsdom, and
 * omitting it always shows them (the "show while the true content width is unknown" default) --
 * that branch split itself is exercised, just not the width-comparison arithmetic below it.
 */
import { expectNoViolations, fireEvent, renderWithProviders, screen, userEvent } from '../../tests';
import { Slider } from './Slider';

const buildElements = (count: number) =>
    Array.from({ length: count }, (_, i) => <div key={i}>Slide {i + 1}</div>);

describe('Slider', () => {
    it('renders no wrapper markup for an empty element list', () => {
        const { container } = renderWithProviders(
            <Slider elements={[]} getScrollFactor={() => 100} />
        );

        expect(container.firstChild).toBeNull();
    });

    describe('showDots', () => {
        it('shows the dots when totalElementsWidth is not provided', () => {
            renderWithProviders(
                <Slider elements={buildElements(3)} getScrollFactor={() => 100} />
            );

            expect(
                screen.getByRole('button', { name: 'Nächster Ausschnitt' })
            ).toBeInTheDocument();
        });

        it('hides the dots once totalElementsWidth is provided -- jsdom reports a 0 container width', () => {
            renderWithProviders(
                <Slider
                    elements={buildElements(3)}
                    getScrollFactor={() => 100}
                    totalElementsWidth={500}
                />
            );

            expect(screen.queryByRole('button', { name: 'Nächster Ausschnitt' })).toBeNull();
        });
    });

    describe('touch scroll listener', () => {
        // Only attached on touch devices (`navigator.maxTouchPoints > 0`); jsdom defaults to 0.
        beforeAll(() => {
            Object.defineProperty(navigator, 'maxTouchPoints', { value: 1, configurable: true });
        });

        afterAll(() => {
            Object.defineProperty(navigator, 'maxTouchPoints', { value: 0, configurable: true });
        });

        it('rounds the scroll position to the nearest step and moves activeStep', () => {
            // getScrollFactor is stubbed to a constant so scrollFactor = 100 + SLIDER_GAP(24) = 124;
            // scrolling to 248px lands exactly on step 2, the last of 3 elements.
            renderWithProviders(
                <Slider
                    elements={buildElements(3)}
                    getScrollFactor={() => 100}
                    data-testid='slider-scroll-container'
                />
            );
            const scrollContainer = screen.getByTestId('slider-scroll-container');
            expect(screen.getByRole('button', { name: 'Vorheriger Ausschnitt' })).toBeDisabled();

            Object.defineProperty(scrollContainer, 'scrollLeft', {
                value: 124 * 2,
                configurable: true
            });
            fireEvent.scroll(scrollContainer);

            expect(screen.getByRole('button', { name: 'Nächster Ausschnitt' })).toBeDisabled();
            expect(screen.getByRole('button', { name: 'Vorheriger Ausschnitt' })).toBeEnabled();
        });

        it('does nothing on a non-touch device -- the listener is never attached', () => {
            Object.defineProperty(navigator, 'maxTouchPoints', { value: 0, configurable: true });

            renderWithProviders(
                <Slider
                    elements={buildElements(3)}
                    getScrollFactor={() => 100}
                    data-testid='slider-scroll-container'
                />
            );
            const scrollContainer = screen.getByTestId('slider-scroll-container');

            Object.defineProperty(scrollContainer, 'scrollLeft', {
                value: 124 * 2,
                configurable: true
            });
            fireEvent.scroll(scrollContainer);

            expect(screen.getByRole('button', { name: 'Vorheriger Ausschnitt' })).toBeDisabled();
        });
    });

    describe('click-driven navigation (handleNext / handleBack)', () => {
        // SliderDots.test.tsx stubs handleNext/handleBack with jest.fn(), so it never exercises
        // the real handlers -- scrollBy (`sliderElement.scrollTo(...)`) plus
        // `setActiveElement(prev => prev +/- 1)`. Drive the real buttons here and assert the same
        // observable the scroll test above does: disabled state at the bounds.
        beforeAll(() => {
            // jsdom implements a no-op `window.scrollTo`, but not `Element.prototype.scrollTo` at
            // all (unlike `window.scrollTo`, calling it throws `TypeError: ... is not a function`)
            // -- stub it the same way `scrollIntoView` is stubbed elsewhere (docs/de/10-entwicklung/testen.md).
            Element.prototype.scrollTo = jest.fn();
        });

        it('advances and retreats activeStep via the real buttons, flipping disabled state at the bounds', async () => {
            const user = userEvent.setup();
            renderWithProviders(<Slider elements={buildElements(3)} getScrollFactor={() => 100} />);

            const nextButton = screen.getByRole('button', { name: 'Nächster Ausschnitt' });
            const backButton = screen.getByRole('button', { name: 'Vorheriger Ausschnitt' });
            expect(backButton).toBeDisabled();
            expect(nextButton).toBeEnabled();

            await user.click(nextButton);
            await user.click(nextButton);

            expect(nextButton).toBeDisabled();
            expect(backButton).toBeEnabled();

            await user.click(backButton);

            expect(nextButton).toBeEnabled();
            expect(backButton).toBeEnabled();
        });
    });

    it('has no accessibility violations', async () => {
        const { container } = renderWithProviders(
            <Slider elements={buildElements(3)} getScrollFactor={() => 100} />
        );

        await expectNoViolations(container);
    });
});
