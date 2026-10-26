const { isRecordId, someRecordHasId } = require('../../../../src/features/relations/recordIds');

const RECORD = { id: 7, documentId: 'abc123' };

describe('isRecordId', () => {
    // Both id forms reach the API: numeric ids from legacy payloads, documentIds from v5 ones.
    it.each([
        ['numeric id', 7],
        ['numeric id as string', '7'],
        ['documentId', 'abc123']
    ])('matches the %s', (_, id) => {
        expect(isRecordId(RECORD, id)).toBe(true);
    });

    it.each([
        ['another id', 8],
        ['another documentId', 'xyz'],
        ['null', null],
        ['undefined', undefined]
    ])('does not match %s', (_, id) => {
        expect(isRecordId(RECORD, id)).toBe(false);
    });

    it('does not match without a record', () => {
        expect(isRecordId(null, 7)).toBe(false);
    });
});

describe('someRecordHasId', () => {
    it('finds the record among others', () => {
        expect(someRecordHasId([{ id: 1, documentId: 'a' }, RECORD], 'abc123')).toBe(true);
    });

    it('answers false for no match, an empty list and no list', () => {
        expect(someRecordHasId([{ id: 1, documentId: 'a' }], 7)).toBe(false);
        expect(someRecordHasId([], 7)).toBe(false);
        expect(someRecordHasId(undefined, 7)).toBe(false);
    });
});
