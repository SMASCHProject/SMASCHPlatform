// getInititals (sic, source typo -- see src/utils/string.ts) must derive initials from a name; it
// feeds the avatar fallback in the member lists.
import { getInititals } from './string';

describe('getInititals', () => {
    it('takes the first letter of each word', () => {
        expect(getInititals('John Doe')).toBe('JD');
    });

    it('returns a single initial for a one-word name', () => {
        expect(getInititals('Madonna')).toBe('M');
    });

    it('ignores repeated/leading/trailing spaces rather than inserting blank initials', () => {
        expect(getInititals('  John   Doe  ')).toBe('JD');
    });

    it('returns an empty string for an empty name', () => {
        expect(getInititals('')).toBe('');
    });
});
