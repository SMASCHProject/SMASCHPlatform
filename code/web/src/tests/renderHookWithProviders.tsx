import { renderHook, RenderHookOptions } from '@testing-library/react';
import { AllProviders } from './providers';

/**
 * `renderHook` wrapped in the app's runtime providers (dictionary + theme).
 *
 * Use for hooks that read context -- e.g. `useTranslations()` / `useLocale()` from next-intl or the
 * Emotion theme. Pure state hooks with no such dependency should use `renderHook` from
 * `@testing-library/react` directly.
 */
const renderHookWithProviders = <Result, Props>(
    render: (initialProps: Props) => Result,
    options?: Omit<RenderHookOptions<Props>, 'wrapper'>
) => renderHook(render, { wrapper: AllProviders, ...options });

export { renderHookWithProviders };
