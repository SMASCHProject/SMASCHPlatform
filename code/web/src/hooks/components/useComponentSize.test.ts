// Regression coverage for useComponentSize: locks down the ResizeObserver lifecycle (observe on
// mount, disconnect on unmount and on element change), the injected external element-state path,
// and the `|| 0` fallback when getBoundingClientRect reports no measurable size.
//
// jest.setup.js stubs ResizeObserver globally as an inert class (observe/disconnect are no-ops,
// the callback never fires) so components that merely construct one don't throw under jsdom.
// That stub is unusable here since this hook's whole job is reacting to the callback, so this
// file installs its own controllable mock that captures the callback for the test to fire by
// hand, and restores the global stub afterwards.

import { Dispatch, SetStateAction } from 'react';
import { act, renderHook } from '@testing-library/react';
import { useComponentSize } from './useComponentSize';

type ResizeCallback = ConstructorParameters<typeof ResizeObserver>[0];

class MockResizeObserver {
    static instances: MockResizeObserver[] = [];
    observe = jest.fn();
    unobserve = jest.fn();
    disconnect = jest.fn();
    callback: ResizeCallback;

    constructor(callback: ResizeCallback) {
        this.callback = callback;
        MockResizeObserver.instances.push(this);
    }

    trigger() {
        this.callback([] as unknown as ResizeObserverEntry[], this as unknown as ResizeObserver);
    }
}

const OriginalResizeObserver = global.ResizeObserver;

beforeEach(() => {
    MockResizeObserver.instances = [];
    global.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
});

afterEach(() => {
    global.ResizeObserver = OriginalResizeObserver;
});

describe('useComponentSize', () => {
    it('starts at 0x0 and only starts observing once an element is set', () => {
        const { result } = renderHook(() => useComponentSize());

        expect(result.current[0]).toEqual({ width: 0, height: 0 });
        expect(MockResizeObserver.instances).toHaveLength(0);

        const element = document.createElement('div');
        act(() => result.current[1](element));

        expect(MockResizeObserver.instances).toHaveLength(1);
        expect(MockResizeObserver.instances[0].observe).toHaveBeenCalledWith(element);
    });

    it('updates the size when the observer callback fires', () => {
        const element = document.createElement('div');
        jest.spyOn(element, 'getBoundingClientRect').mockReturnValue({
            width: 120,
            height: 80
        } as DOMRect);

        const { result } = renderHook(() => useComponentSize());
        act(() => result.current[1](element));
        act(() => MockResizeObserver.instances[0].trigger());

        expect(result.current[0]).toEqual({ width: 120, height: 80 });
    });

    it('falls back to 0 when getBoundingClientRect reports no measurable size', () => {
        const element = document.createElement('div');
        jest.spyOn(element, 'getBoundingClientRect').mockReturnValue({
            width: undefined,
            height: undefined
        } as unknown as DOMRect);

        const { result } = renderHook(() => useComponentSize());
        act(() => result.current[1](element));
        act(() => MockResizeObserver.instances[0].trigger());

        expect(result.current[0]).toEqual({ width: 0, height: 0 });
    });

    it('disconnects the observer on unmount', () => {
        const element = document.createElement('div');
        const { result, unmount } = renderHook(() => useComponentSize());
        act(() => result.current[1](element));

        const observerInstance = MockResizeObserver.instances[0];
        unmount();

        expect(observerInstance.disconnect).toHaveBeenCalledTimes(1);
    });

    it('disconnects the previous observer and observes anew when the element changes', () => {
        const first = document.createElement('div');
        const second = document.createElement('span');

        const { result } = renderHook(() => useComponentSize());
        act(() => result.current[1](first));
        const firstObserver = MockResizeObserver.instances[0];

        act(() => result.current[1](second));

        expect(firstObserver.disconnect).toHaveBeenCalledTimes(1);
        expect(MockResizeObserver.instances).toHaveLength(2);
        expect(MockResizeObserver.instances[1].observe).toHaveBeenCalledWith(second);
    });

    it('uses an injected external element state instead of its own', () => {
        const element = document.createElement('div');
        const setElement: Dispatch<SetStateAction<HTMLDivElement | null>> = jest.fn();

        const { result } = renderHook(() => useComponentSize([element, setElement]));

        // The element from the external state is observed immediately, without ever calling the
        // returned setter.
        expect(MockResizeObserver.instances).toHaveLength(1);
        expect(MockResizeObserver.instances[0].observe).toHaveBeenCalledWith(element);

        // The returned setter is the injected one, not an internally-managed setState.
        const otherElement = document.createElement('div');
        act(() => result.current[1](otherElement));
        expect(setElement).toHaveBeenCalledWith(otherElement);
    });
});
