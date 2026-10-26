import { RTimeStamps } from '../remote/general';
import { mapTimeStampAttributes } from './mapTimestamps';

/*
Strapi sends ISO strings, the domain types declare Dates. This is the only place that converts,
and three mappers rely on it -- see the remote/domain split in
docs/de/10-entwicklung/architektur.md ("Remote-, Domänen- und Mapping-Typen").
*/
describe('mapTimeStampAttributes', () => {
    it('parses the strings into dates', () => {
        const mapped = mapTimeStampAttributes({
            createdAt: '2026-01-02T10:00:00.000Z',
            updatedAt: '2026-01-03T10:00:00.000Z',
            publishedAt: '2026-01-04T10:00:00.000Z'
        } as RTimeStamps);

        expect(mapped.createdAt).toEqual(new Date('2026-01-02T10:00:00.000Z'));
        expect(mapped.updatedAt).toEqual(new Date('2026-01-03T10:00:00.000Z'));
        expect(mapped.publishedAt).toEqual(new Date('2026-01-04T10:00:00.000Z'));
    });

    // A draft has no publish date -- that stays null instead of becoming an Invalid Date.
    it('keeps an unpublished entry at null', () => {
        const mapped = mapTimeStampAttributes({
            createdAt: '2026-01-02T10:00:00.000Z',
            updatedAt: '2026-01-03T10:00:00.000Z',
            publishedAt: null
        } as RTimeStamps);

        expect(mapped.publishedAt).toBeNull();
    });
});
