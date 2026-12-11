import { generateStrapiQueryString } from './queryOptions';

// generateStrapiQueryString sits under *every* CMS fetch: it turns the options object into the
// Strapi 5 query syntax via `qs` + `fixURI`. The exact string is a silent contract -- if the `qs`
// config drifts (arrayFormat, allowDots) or `fixURI` stops un-encoding a bracket, every filtered
// or populated fetch breaks without a type error. These tests pin that string.

describe('generateStrapiQueryString', () => {
    it('returns an empty string for no options', () => {
        expect(generateStrapiQueryString()).toBe('');
        expect(generateStrapiQueryString({})).toBe('');
    });

    it('encodes a single scalar filter', () => {
        expect(generateStrapiQueryString({ filters: { name: 'Beispielstadt' } })).toBe('?filters[name]=Beispielstadt');
    });

    it('uses indexed array syntax for a multi-value filter', () => {
        expect(generateStrapiQueryString({ filters: { id: [1, 2] } })).toBe(
            '?filters[id][0]=1&filters[id][1]=2'
        );
    });

    it('indexes sort entries and leaves the field:direction colon un-encoded', () => {
        expect(generateStrapiQueryString({ sort: ['name:asc', 'city:desc'] })).toBe(
            '?sort[0]=name:asc&sort[1]=city:desc'
        );
    });

    it('serialises pagination', () => {
        expect(generateStrapiQueryString({ pagination: { start: 0, limit: 10 } })).toBe(
            '?pagination[start]=0&pagination[limit]=10'
        );
    });

    it('serialises locale as a flat key', () => {
        expect(generateStrapiQueryString({ locale: 'de' })).toBe('?locale=de');
    });

    it('indexes a populate array', () => {
        expect(generateStrapiQueryString({ populate: ['members', 'tandemSchools'] })).toBe(
            '?populate[0]=members&populate[1]=tandemSchools'
        );
    });

    it('keeps the operator token `$eq` un-encoded in a nested filter', () => {
        expect(
            generateStrapiQueryString({ filters: { school: { documentId: { $eq: 'abc' } } } })
        ).toBe('?filters[school][documentId][$eq]=abc');
    });

    // The contract that silently breaks all filtered fetches: a representative combined query.
    it('combines filters, populate, locale and sort in the qs field order', () => {
        expect(
            generateStrapiQueryString({
                filters: { name: 'Beispielstadt' },
                populate: ['members'],
                locale: 'de',
                sort: ['name:asc']
            })
        ).toBe('?filters[name]=Beispielstadt&populate[0]=members&locale=de&sort[0]=name:asc');
    });
});
