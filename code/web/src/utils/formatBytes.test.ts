import { formatBytes } from './formatBytes';

// formatBytes takes a raw byte count (unlike some sister-project variants that take KB) and picks
// a unit via a log1024 index into `sizes`, starting at 'Bytes'. Locks down the `0`/falsy guard and
// the unit-scaling boundaries FileList relies on to show a human-readable upload size.

describe('formatBytes', () => {
    describe('falsy and invalid input', () => {
        it.each([
            [0, '0 Bytes'],
            [NaN, '0 Bytes']
        ])('returns "0 Bytes" for %p', (input, expected) => {
            expect(formatBytes(input)).toBe(expected);
        });
    });

    describe('values that stay in Bytes', () => {
        it('formats a value below 1 KB as Bytes', () => {
            expect(formatBytes(500)).toBe('500 Bytes');
        });

        it('formats a value just under the KB boundary as Bytes', () => {
            expect(formatBytes(1023)).toBe('1023 Bytes');
        });
    });

    describe('scaling to larger units', () => {
        it('scales 1024 bytes to 1 KB', () => {
            expect(formatBytes(1024)).toBe('1 KB');
        });

        it('scales 1024^2 bytes to 1 MB', () => {
            expect(formatBytes(1024 ** 2)).toBe('1 MB');
        });

        it('scales 1024^3 bytes to 1 GB', () => {
            expect(formatBytes(1024 ** 3)).toBe('1 GB');
        });

        it('scales 1024^4 bytes to 1 TB', () => {
            expect(formatBytes(1024 ** 4)).toBe('1 TB');
        });
    });

    describe('the decimals parameter', () => {
        it('defaults to 2 decimals, trimming trailing zeros', () => {
            expect(formatBytes(1536)).toBe('1.5 KB');
        });

        it('rounds to the given number of decimals', () => {
            // 1500 / 1024 = 1.46484... KB
            expect(formatBytes(1500)).toBe('1.46 KB');
        });

        it('rounds to whole numbers when decimals = 0', () => {
            expect(formatBytes(1500, 0)).toBe('1 KB');
        });

        it('supports more precision', () => {
            expect(formatBytes(1500, 3)).toBe('1.465 KB');
        });

        it('treats a negative decimals value as 0', () => {
            expect(formatBytes(1500, -2)).toBe('1 KB');
        });
    });
});
