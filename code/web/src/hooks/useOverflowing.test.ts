// Regression coverage for useIsOverflowing: locks down that overflow is computed once on
// mount from scrollWidth/clientWidth (the effect runs with an empty dependency array), that a
// null ref does not crash and falls back to a sensible default, and pins the known limitation
// that the hook does NOT react to size changes after mount — so a future refactor to something
// like a ResizeObserver is a conscious choice, not an accidental behaviour change.
import { RefObject } from 'react';
import { act, renderHook } from '@testing-library/react';
import { useIsOverflowing } from './useOverflowing';

const makeRef = (scrollWidth: number, clientWidth: number): RefObject<HTMLElement | null> => ({
    current: { scrollWidth, clientWidth } as HTMLElement
});

describe('useIsOverflowing', () => {
    it('returns true when scrollWidth exceeds clientWidth on mount', () => {
        const ref = makeRef(200, 100);

        const { result } = renderHook(() => useIsOverflowing(ref));

        expect(result.current).toBe(true);
    });

    it('returns false when the content fits', () => {
        const ref = makeRef(100, 100);

        const { result } = renderHook(() => useIsOverflowing(ref));

        expect(result.current).toBe(false);
    });

    it('does not crash when the ref is not attached and keeps the default (non-overflowing) state', () => {
        const ref: RefObject<HTMLElement | null> = { current: null };

        const { result } = renderHook(() => useIsOverflowing(ref));

        expect(result.current).toBe(false);
    });

    it('invokes the optional callback with the computed overflow state on mount', () => {
        const ref = makeRef(200, 100);
        const callback = jest.fn();

        renderHook(() => useIsOverflowing(ref, callback));

        expect(callback).toHaveBeenCalledTimes(1);
        expect(callback).toHaveBeenCalledWith(true);
    });

    // Known limitation: the effect's dependency array is empty ("only check on initial
    // render"), so it never re-measures after mount. If the element's dimensions change later
    // (content grows into overflow, or a resize shrinks the box), the returned value goes
    // stale. This test documents that gap so it stays a conscious tradeoff.
    it('does NOT update when the element size changes after mount (documents the empty-deps limitation)', () => {
        const el = { scrollWidth: 100, clientWidth: 100 } as HTMLElement;
        const ref: RefObject<HTMLElement | null> = { current: el };

        const { result } = renderHook(() => useIsOverflowing(ref));

        expect(result.current).toBe(false);

        act(() => {
            Object.defineProperty(el, 'scrollWidth', { value: 300, configurable: true });
        });

        expect(result.current).toBe(false);
    });
});
