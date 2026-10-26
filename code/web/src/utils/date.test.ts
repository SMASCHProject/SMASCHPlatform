// Regression lock: makeDateFromTimeSring (sic, source typo -- see src/utils/date.ts) must parse
// an "HH:mm" string into today's Date at that hour/minute, including the non-obvious fact that
// it does NOT reset seconds/milliseconds -- those leak in from `new Date()` ("now"). That matters
// for its one call site (AnnounceMeetingModal), which only reads hours/minutes back out via a
// time picker, so the leak is currently harmless but easy to trip over if that assumption changes.
//
// formatDate/formatTimeForCMS/formatDateTimeString are thin one-line date-fns `format()` wrappers
// with a fixed format string and no branching -- left untested per the project's regression-first
// convention (see docs/de/10-entwicklung/testen.md), matching tash-frontend's date.test.ts which excludes its
// equivalent thin wrappers for the same reason. This file (unlike tash-frontend's) has no
// locale-dependent formatting helper to cover -- none of its exports take a locale argument.
import { makeDateFromTimeSring } from './date';

describe('makeDateFromTimeSring', () => {
    it('sets hours and minutes from an "HH:mm" string', () => {
        const date = makeDateFromTimeSring('09:05');
        expect(date.getHours()).toBe(9);
        expect(date.getMinutes()).toBe(5);
    });

    it('accepts single-digit hours and minutes', () => {
        const date = makeDateFromTimeSring('9:5');
        expect(date.getHours()).toBe(9);
        expect(date.getMinutes()).toBe(5);
    });

    it("keeps today's date", () => {
        const now = new Date();
        const date = makeDateFromTimeSring('14:30');
        expect(date.getFullYear()).toBe(now.getFullYear());
        expect(date.getMonth()).toBe(now.getMonth());
        expect(date.getDate()).toBe(now.getDate());
    });

    describe('with a pinned clock', () => {
        beforeEach(() => {
            jest.useFakeTimers();
            jest.setSystemTime(new Date(2026, 0, 1, 10, 20, 33, 456));
        });

        afterEach(() => {
            jest.useRealTimers();
        });

        it('does not reset seconds/milliseconds -- they leak in from "now"', () => {
            const date = makeDateFromTimeSring('09:05');

            expect(date.getSeconds()).toBe(33);
            expect(date.getMilliseconds()).toBe(456);
        });
    });

    it('produces an invalid date for an empty string', () => {
        const date = makeDateFromTimeSring('');
        expect(Number.isNaN(date.getTime())).toBe(true);
    });
});
