import { render, RenderOptions } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactElement } from 'react';
import { AllProviders } from './providers';

/**
 * Renders a component wrapped in the app's runtime providers (dictionary + theme).
 *
 * Convention: import everything a component test needs from the `tests` barrel -- it re-exports the
 * Testing Library surface (`screen`, `waitFor`, ...) and `userEvent` alongside this, so a test file
 * needs a single import line.
 */
const renderWithProviders = (ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) =>
    render(ui, { wrapper: AllProviders, ...options });

// Deliberately not `export *`: a bare `render` / `renderHook` from the kit would let a test skip
// the providers without noticing. Those come from `@testing-library/react` directly and only when
// a test really wants no providers (see docs/de/10-entwicklung/testen.md).
export {
    act,
    cleanup,
    fireEvent,
    screen,
    waitFor,
    waitForElementToBeRemoved,
    within
} from '@testing-library/react';
export type { RenderOptions, RenderResult } from '@testing-library/react';
export { renderWithProviders, userEvent };
