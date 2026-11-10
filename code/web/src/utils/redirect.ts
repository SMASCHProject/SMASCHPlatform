/**
 * The target to send a user to after the login, from a `from` query parameter anyone can set in a
 * link. Only a path on the platform's own origin passes; anything else (another host, `//host`,
 * `/\host`, a path resolving to `//host`, `javascript:`) falls back. Resolving with `URL` applies
 * the same parsing the browser applies when navigating, so no spelling slips past a string check.
 *
 * @param from - the requested target, a path or an absolute URL
 * @param fallback - the path to use when `from` is missing or foreign
 * @param origin - the platform's origin, `window.location.origin`
 * @returns a path with query and hash, without the origin
 */
const toSafeRedirect = (from: string | null, fallback: string, origin: string): string => {
    if (!from) return fallback;

    try {
        const url = new URL(from, origin);
        // A path that resolves to `//host` (`/.//host`, `/a/..//host`) is same-origin here, but
        // the router reads the returned path as protocol-relative and leaves the platform.
        const isOwnPath = url.origin === origin && !url.pathname.startsWith('//');
        return isOwnPath ? `${url.pathname}${url.search}${url.hash}` : fallback;
    } catch {
        return fallback;
    }
};

export { toSafeRedirect };
