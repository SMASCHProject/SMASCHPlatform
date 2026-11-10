import { toSafeRedirect } from './redirect';

// The login page sends the user back to `from` after signing in. `from` is a query parameter
// anyone can set in a link, so without this check `/login?from=https://evil.example` was an open
// redirect: a phishing page reached through the platform's own login. Only paths on the
// platform's own origin pass.

const ORIGIN = 'https://plattform.example.org';
const FALLBACK = '/dashboard';

describe('toSafeRedirect', () => {
    it.each([
        ['/de/protopractices/abc', '/de/protopractices/abc'],
        ['/de/protopractices/abc?tab=t1&subtab=s2', '/de/protopractices/abc?tab=t1&subtab=s2'],
        [`${ORIGIN}/de/schools`, '/de/schools']
    ])('keeps the own path %s', (from, expected) => {
        expect(toSafeRedirect(from, FALLBACK, ORIGIN)).toBe(expected);
    });

    it.each([
        'https://evil.example/login',
        '//evil.example/login',
        '/\\evil.example/login',
        'javascript:alert(1)',
        // Same origin, but the resolved path starts with `//` and reads as protocol-relative.
        '/.//evil.example/login',
        '/a/..//evil.example',
        `${ORIGIN}//evil.example/login`,
        'http://plattform.example.org/de/schools'
    ])('falls back for the foreign target %s', (from) => {
        expect(toSafeRedirect(from, FALLBACK, ORIGIN)).toBe(FALLBACK);
    });

    it.each([null, ''])('falls back without a target (%p)', (from) => {
        expect(toSafeRedirect(from, FALLBACK, ORIGIN)).toBe(FALLBACK);
    });
});
