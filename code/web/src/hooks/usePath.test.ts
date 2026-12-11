import { renderHook } from '@testing-library/react';
import { usePathname, useSearchParams } from 'next/navigation';
import { usePath, useSectionLink } from './usePath';

// usePath strips the locale prefix; the off-by-one lives in `substring(localePrefix.length + 1)`.
// useSectionLink assembles the absolute deep link (origin + path + query + #section). Both feed
// share/anchor links, so a wrong offset or a lost query breaks navigation.

const mockedPathname = jest.mocked(usePathname);
const mockedSearchParams = jest.mocked(useSearchParams);

const atPath = (path: string, query = '') => {
    mockedPathname.mockReturnValue(path);
    mockedSearchParams.mockReturnValue(new URLSearchParams(query) as never);
};

describe('usePath', () => {
    it.each([
        ['/', '/'],
        ['/de', '/'],
        ['/de/foo', '/foo'],
        ['/de/foo/bar', '/foo/bar'],
        ['/foo', '/foo']
    ])('strips the locale prefix from %s -> %s', (path, expected) => {
        atPath(path);
        expect(renderHook(() => usePath()).result.current).toBe(expected);
    });
});

describe('useSectionLink', () => {
    it('builds an absolute link with the section anchor', () => {
        atPath('/de/foo');
        expect(renderHook(() => useSectionLink('section-1')).result.current).toBe(
            'http://localhost/de/foo#section-1'
        );
    });

    it('includes query params when present', () => {
        atPath('/de/foo', 'a=1');
        expect(renderHook(() => useSectionLink('section-1')).result.current).toBe(
            'http://localhost/de/foo?a=1#section-1'
        );
    });
});
