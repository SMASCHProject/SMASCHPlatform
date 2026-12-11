import { act, renderHook } from '@testing-library/react';
import { useFormValidationState } from './useFormValidationState';

// A useState-like hook returning { value, isValid, isMandatory } plus an updater. The logic worth
// pinning: isValid is computed eagerly (already correct on first render), a mandatory field is
// invalid while empty (via isObjectEmpty) *and* must also pass the caller's validate, and the
// updater recomputes validity on every change. Backs every controlled form field.

describe('useFormValidationState', () => {
    it('computes isValid eagerly on the initial render', () => {
        const { result } = renderHook(() => useFormValidationState('abc'));
        expect(result.current[0]).toEqual({ value: 'abc', isValid: true, isMandatory: false });
    });

    it('marks a mandatory empty value invalid', () => {
        const { result } = renderHook(() => useFormValidationState('', true));
        expect(result.current[0].isValid).toBe(false);
    });

    it('combines the empty check with the caller validate', () => {
        const validate = (v: string) => v.startsWith('A');
        const { result } = renderHook(() => useFormValidationState<string>('Abc', true, validate));
        expect(result.current[0].isValid).toBe(true);

        act(() => result.current[1]('Bcd'));
        expect(result.current[0].isValid).toBe(false);
    });

    it('ignores the empty check for a non-mandatory field but still runs validate', () => {
        const validate = (v: string) => v.length < 3;
        const { result } = renderHook(() => useFormValidationState<string>('', false, validate));
        expect(result.current[0].isValid).toBe(true);

        act(() => result.current[1]('toolong'));
        expect(result.current[0].isValid).toBe(false);
    });

    it('treats an empty object value as invalid when mandatory', () => {
        const { result } = renderHook(() => useFormValidationState<Record<string, unknown>>({}, true));
        expect(result.current[0].isValid).toBe(false);

        act(() => result.current[1]({ a: 'x' }));
        expect(result.current[0]).toMatchObject({ value: { a: 'x' }, isValid: true });
    });

    it('applies sequential updates without losing the latest value', () => {
        const { result } = renderHook(() => useFormValidationState('start'));
        act(() => result.current[1]('first'));
        act(() => result.current[1]('second'));
        expect(result.current[0].value).toBe('second');
    });
});
