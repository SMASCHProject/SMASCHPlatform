// Locks down the useToggle contract: toggle() flips the boolean, toggle(value) sets it
// explicitly, and the returned toggle function keeps a stable identity across re-renders
// (52 call sites rely on this for useEffect/useCallback dependency arrays and memoized props).
import { act, renderHook } from '@testing-library/react';

import { useToggle } from './useToggle';

describe('useToggle', () => {
    describe('initial state', () => {
        it('defaults to false', () => {
            const { result } = renderHook(() => useToggle());
            expect(result.current[0]).toBe(false);
        });

        it('uses a custom initial state', () => {
            const { result } = renderHook(() => useToggle(true));
            expect(result.current[0]).toBe(true);
        });
    });

    describe('toggle() with no argument', () => {
        it('flips false to true', () => {
            const { result } = renderHook(() => useToggle(false));

            act(() => result.current[1]());

            expect(result.current[0]).toBe(true);
        });

        it('flips back to the original value when called twice', () => {
            const { result } = renderHook(() => useToggle(false));

            act(() => result.current[1]());
            act(() => result.current[1]());

            expect(result.current[0]).toBe(false);
        });
    });

    describe('toggle(value) with an explicit boolean', () => {
        it('sets the state to true', () => {
            const { result } = renderHook(() => useToggle(false));

            act(() => result.current[1](true));

            expect(result.current[0]).toBe(true);
        });

        it('sets the state to false', () => {
            const { result } = renderHook(() => useToggle(true));

            act(() => result.current[1](false));

            expect(result.current[0]).toBe(false);
        });

        it('stays true when set to true repeatedly', () => {
            const { result } = renderHook(() => useToggle(false));

            act(() => result.current[1](true));
            act(() => result.current[1](true));

            expect(result.current[0]).toBe(true);
        });
    });

    describe('toggle function identity', () => {
        it('stays stable across re-renders triggered by state changes', () => {
            const { result } = renderHook(() => useToggle(false));
            const firstToggle = result.current[1];

            act(() => result.current[1]());

            expect(result.current[1]).toBe(firstToggle);
        });

        it('stays stable across re-renders triggered by parent props', () => {
            const { result, rerender } = renderHook(
                ({ initial }) => useToggle(initial),
                { initialProps: { initial: false } }
            );
            const firstToggle = result.current[1];

            rerender({ initial: true });

            expect(result.current[1]).toBe(firstToggle);
        });
    });
});
