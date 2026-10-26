import { isObjectEmpty } from './isObjectEmpty';

// The recursive emptiness check underpinning all form validation. The subtle rules: a whitespace
// string is empty, a Date is never empty, and the array-before-object branch ordering matters (an
// empty array is technically an object). A regression here makes mandatory fields pass validation
// while blank, or blocks a valid Date/0 value.

describe('isObjectEmpty', () => {
    it.each([
        [null, true],
        [undefined, true],
        ['', true],
        ['   ', true],
        ['x', false],
        [0, false],
        [false, false]
    ])('scalar %p -> %s', (value, expected) => {
        expect(isObjectEmpty(value)).toBe(expected);
    });

    it('treats a Date as not empty', () => {
        expect(isObjectEmpty(new Date())).toBe(false);
    });

    it('handles arrays via every-element recursion', () => {
        expect(isObjectEmpty([])).toBe(true);
        expect(isObjectEmpty(['', null])).toBe(true);
        expect(isObjectEmpty(['', 'x'])).toBe(false);
    });

    it('handles objects and nested structures', () => {
        expect(isObjectEmpty({})).toBe(true);
        expect(isObjectEmpty({ a: '', b: null })).toBe(true);
        expect(isObjectEmpty({ a: 'x' })).toBe(false);
        expect(isObjectEmpty({ a: { b: [] } })).toBe(true);
        expect(isObjectEmpty({ a: { b: ['x'] } })).toBe(false);
    });
});
