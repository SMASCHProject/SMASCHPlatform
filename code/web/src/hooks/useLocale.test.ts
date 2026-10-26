import { renderHook } from '@testing-library/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useLocale } from './useLocale';

// useLocale rewrites the URL path to switch language, and the index math is the fragile part:
// `splice(1, localePrefix ? 1 : 0, newLocale)` must *replace* an existing prefix but *insert* when
// there is none, all while preserving query params. A regression drops the rest of the route or
// doubles the locale segment.

const mockReplace = jest.fn();
const mockedRouter = jest.mocked(useRouter);
const mockedPathname = jest.mocked(usePathname);
const mockedSearchParams = jest.mocked(useSearchParams);

const setup = (path: string, query = '') => {
    mockedRouter.mockReturnValue({ replace: mockReplace } as never);
    mockedPathname.mockReturnValue(path);
    mockedSearchParams.mockReturnValue(new URLSearchParams(query) as never);
    return renderHook(() => useLocale());
};

describe('useLocale', () => {
    it('replaces an existing locale prefix', () => {
        setup('/de/foo').result.current.updateLocale('en');
        expect(mockReplace).toHaveBeenCalledWith('/en/foo');
    });

    it('inserts a locale when the path has none', () => {
        setup('/foo').result.current.updateLocale('en');
        expect(mockReplace).toHaveBeenCalledWith('/en/foo');
    });

    it('inserts a locale at the root path', () => {
        setup('/').result.current.updateLocale('en');
        expect(mockReplace).toHaveBeenCalledWith('/en/');
    });

    it('preserves and re-appends query params', () => {
        setup('/de/foo', 'a=1&b=2').result.current.updateLocale('en');
        expect(mockReplace).toHaveBeenCalledWith('/en/foo?a=1&b=2');
    });

    it('is a no-op for an unknown locale', () => {
        setup('/de/foo').result.current.updateLocale('xx' as never);
        expect(mockReplace).not.toHaveBeenCalled();
    });

    it('reports the current locale, falling back to the default', () => {
        expect(setup('/en/foo').result.current.locale).toBe('en');
        expect(setup('/foo').result.current.locale).toBe('de');
    });
});
