import { renderHook } from '@testing-library/react';
import { Breakpoint } from '../types';
import { useBreakpoint } from './useBreakpoint';

// The biggest layout-reach hook (~41 usages). It maps two MUI media queries to a Breakpoint and
// guards hydration by returning Expanded until the client has mounted (so SSR and first client
// render agree). A regression here misplaces every responsive layout or reintroduces a hydration
// mismatch.

// useBreakpoint imports `useEffect` by name, so spying on React.useEffect cannot suppress it.
// Instead control the mounted flag through useToggle, which the hook uses for `isClient`.
let mockIsClient = true;
jest.mock('./useToggle', () => ({ useToggle: () => [mockIsClient, jest.fn()] }));

let mockMatches: { compact: boolean; medium: boolean } = { compact: false, medium: false };
jest.mock('@mui/material', () => ({
    ...jest.requireActual('@mui/material'),
    useMediaQuery: (queryFn: unknown) => {
        const key =
            typeof queryFn === 'function'
                ? (queryFn as (t: unknown) => string)({ breakpoints: { only: (k: string) => k } })
                : queryFn;
        return mockMatches[key as 'compact' | 'medium'] ?? false;
    }
}));

describe('useBreakpoint', () => {
    beforeEach(() => {
        mockMatches = { compact: false, medium: false };
        mockIsClient = true;
    });

    it('returns Expanded before the client has mounted', () => {
        mockIsClient = false;
        mockMatches = { compact: true, medium: false };
        expect(renderHook(() => useBreakpoint()).result.current).toBe(Breakpoint.Expanded);
    });

    it('returns Compact when the compact query matches', () => {
        mockMatches = { compact: true, medium: false };
        expect(renderHook(() => useBreakpoint()).result.current).toBe(Breakpoint.Compact);
    });

    it('returns Medium when only the medium query matches', () => {
        mockMatches = { compact: false, medium: true };
        expect(renderHook(() => useBreakpoint()).result.current).toBe(Breakpoint.Medium);
    });

    it('returns Expanded when neither query matches', () => {
        mockMatches = { compact: false, medium: false };
        expect(renderHook(() => useBreakpoint()).result.current).toBe(Breakpoint.Expanded);
    });
});
