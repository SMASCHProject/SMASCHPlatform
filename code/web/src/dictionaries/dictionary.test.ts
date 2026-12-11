import { dictionaries, locales } from './dictionary';

/*
The texts are hand-maintained per language, with de.ts as the canonical shape and en.ts/pl.ts
annotated as Dictionary -- so tsc already rejects a missing or extra key. This test is the runtime
belt-and-suspenders the ticket asks for: it fails loudly if the type safety is ever bypassed
(e.g. an `as any`) and a locale drifts out of key parity.
*/

const keyPaths = (value: unknown, prefix = ''): string[] => {
    if (value === null || typeof value !== 'object') {
        return [prefix];
    }
    return Object.entries(value as Record<string, unknown>)
        .flatMap(([key, child]) => keyPaths(child, prefix ? `${prefix}.${key}` : key))
        .sort();
};

describe('dictionaries', () => {
    it('exposes all three locales', () => {
        expect(locales).toEqual(['de', 'en', 'pl']);
    });

    it.each(['en', 'pl'] as const)('keeps %s in key parity with de', (locale) => {
        expect(keyPaths(dictionaries[locale])).toEqual(keyPaths(dictionaries.de));
    });

    // The former a11y.ts is now a regular namespace -- guards that the merge is not silently lost.
    it.each(locales)('carries the a11y namespace in %s', (locale) => {
        expect(dictionaries[locale].a11y.skip_to_content).toEqual(expect.any(String));
    });
});
