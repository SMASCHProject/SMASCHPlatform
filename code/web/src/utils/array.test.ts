import { getNonIntersection, removeEmptyValues, sortByCreatedAt } from './array';

// Foundational helpers. removeEmptyValues is the "silent omit" mechanism every mapper leans on, so
// its rule (drop only null/undefined, keep falsy-but-valid 0/''/false) is load-bearing.
// sortByCreatedAt sorts newest-first and mutates in place; getNonIntersection diffs by id.

describe('removeEmptyValues', () => {
    it('drops null and undefined but keeps falsy-but-valid values', () => {
        expect(removeEmptyValues([1, null, 2, undefined, 0, '', false])).toEqual([
            1, 2, 0, '', false
        ]);
    });
});

describe('getNonIntersection', () => {
    const a = { id: 1 };
    const b = { id: 2 };
    const c = { id: 3 };

    it('returns the first-array items whose id is absent from the second', () => {
        expect(getNonIntersection([a, b], [b, c])).toEqual([a]);
    });

    it('is direction-sensitive', () => {
        expect(getNonIntersection([b, c], [a, b])).toEqual([c]);
    });
});

describe('sortByCreatedAt', () => {
    it('orders newest-first across mixed string and Date inputs', () => {
        const older = { id: 1, createdAt: '2026-01-01T00:00:00.000Z' };
        const newer = { id: 2, createdAt: new Date('2026-05-01T00:00:00.000Z') };
        expect(sortByCreatedAt([older, newer]).map((x) => x.id)).toEqual([2, 1]);
    });

    it('mutates the input array in place', () => {
        const input = [
            { id: 1, createdAt: '2026-01-01T00:00:00.000Z' },
            { id: 2, createdAt: '2026-05-01T00:00:00.000Z' }
        ];
        const result = sortByCreatedAt(input);
        expect(result).toBe(input);
        expect(input.map((x) => x.id)).toEqual([2, 1]);
    });
});

describe('Array.prototype.filteredMap', () => {
    it('maps and filters (null) in a single pass', () => {
        expect([1, 2, 3, 4].filteredMap((n) => (n % 2 === 0 ? n * 10 : null))).toEqual([20, 40]);
    });
});
