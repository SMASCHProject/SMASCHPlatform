import { isDomain, openInNewTab, redirectTo, trimURL } from './link';

// getExternalUrl normalizes a user-typed link into an absolute https URL. It special-cases input
// that already starts with `https://` (returned unchanged) and a bare `www.`-prefixed domain
// (prefixed with only the scheme, so the `www.` is not doubled — the regression this file locks
// down). Anything else falls into the `https://www.${url}` branch. getExternalUrl itself is not
// exported, so it is exercised here through the two functions that call it,
// `openInNewTab`/`redirectTo`, by spying on `window.open`. isDomain/trimURL are simple
// string-prefix/normalization helpers used to detect and display a link's domain.

describe('getExternalUrl (via openInNewTab)', () => {
    let openSpy: jest.SpyInstance;

    beforeEach(() => {
        openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
    });

    afterEach(() => {
        openSpy.mockRestore();
    });

    it('opens an https:// url unchanged', () => {
        openInNewTab('https://example.com');
        expect(openSpy).toHaveBeenCalledWith('https://example.com', '_blank', 'noopener,noreferrer');
    });

    it('prepends https:// (keeping the leading slash) for a /www. path (dedicated branch)', () => {
        // Current behaviour: this branch returns `https://${url}` verbatim, so the leading
        // slash from the input is kept, producing a triple slash after the scheme.
        openInNewTab('/www.example.com');
        expect(openSpy).toHaveBeenCalledWith(
            'https:///www.example.com',
            '_blank',
            'noopener,noreferrer'
        );
    });

    it('prepends https://www. to a bare domain', () => {
        openInNewTab('example.com');
        expect(openSpy).toHaveBeenCalledWith(
            'https://www.example.com',
            '_blank',
            'noopener,noreferrer'
        );
    });

    it('prepends https://www. to a domain with a path', () => {
        openInNewTab('example.com/path?q=1');
        expect(openSpy).toHaveBeenCalledWith(
            'https://www.example.com/path?q=1',
            '_blank',
            'noopener,noreferrer'
        );
    });

    // Regression lock: a bare `www.`-prefixed domain (a completely ordinary input for a "website"
    // field) is prefixed with only the scheme, not a second `www.`. This previously fell into the
    // catch-all `https://www.${url}` branch and produced a broken `https://www.www.example.com`.
    it('does not double the www. prefix for an already www.-prefixed domain', () => {
        openInNewTab('www.example.com');
        expect(openSpy).toHaveBeenCalledWith(
            'https://www.example.com',
            '_blank',
            'noopener,noreferrer'
        );
    });
});

describe('redirectTo', () => {
    it('opens the resolved external url in the current tab', () => {
        const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
        redirectTo('example.com');
        expect(openSpy).toHaveBeenCalledWith('https://www.example.com', 'noopener,noreferrer');
        openSpy.mockRestore();
    });
});

describe('trimURL', () => {
    it.each([
        ['https://www.example.com', 'example.com'],
        ['https://example.com', 'example.com'],
        ['www.example.com', 'example.com'],
        ['example.com', 'example.com']
    ])('strips scheme and www: %s -> %s', (input, expected) => {
        expect(trimURL(input)).toBe(expected);
    });

    it('only strips the first www. occurrence', () => {
        // `.replace` without a global flag replaces a single match.
        expect(trimURL('https://www.www.example.com')).toBe('www.example.com');
    });
});

describe('isDomain', () => {
    it.each([
        'example.com',
        'https://example.com',
        'https://www.example.com',
        'www.example.com'
    ])('recognises %s as the domain', (url) => {
        expect(isDomain(url, 'example.com')).toBe(true);
    });

    it('returns false for a different domain', () => {
        expect(isDomain('https://other.com', 'example.com')).toBe(false);
    });

    it('returns false for a domain that only appears mid-string, not as a prefix', () => {
        expect(isDomain('https://sub.example.com', 'example.com')).toBe(false);
    });
});
