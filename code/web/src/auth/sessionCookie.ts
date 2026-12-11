/**
 * Single source of truth for the NextAuth session cookie name.
 *
 * Pinned instead of letting Auth.js derive it per request from the protocol, so that the cookie
 * writer (`auth.config.ts`) and the server-side reader (`getToken()` in `authSession.ts`) always
 * agree. The JWT encryption salt equals the cookie name on both sides, so this constant also keeps
 * encode and decode in sync.
 *
 * The name matches the Auth.js defaults: `__Secure-` prefixed on HTTPS deployments, unprefixed on
 * local HTTP dev where prefixed cookies cannot be set. Derived from `NEXTAUTH_URL` at startup.
 */
const useSecureCookie = process.env.NEXTAUTH_URL?.startsWith('https://') ?? false;

const SESSION_COOKIE_NAME = useSecureCookie
    ? '__Secure-authjs.session-token'
    : 'authjs.session-token';

export { SESSION_COOKIE_NAME };
