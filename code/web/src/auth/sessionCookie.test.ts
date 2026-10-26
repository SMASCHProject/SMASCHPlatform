/*
SESSION_COOKIE_NAME is the one place the cookie writer (auth.config.ts) and the server-side
reader (getToken() in authSession.ts) agree on. It doubles as the JWT encryption salt, so a
mismatch does not fail loudly -- every getToken() call just returns null and the app behaves as
logged out. The name is derived from NEXTAUTH_URL at module load, so each case re-imports the
module in isolation with a different environment.
*/
const loadSessionCookieName = (nextAuthUrl: string | undefined): string => {
    let name = '';
    jest.isolateModules(() => {
        if (nextAuthUrl === undefined) {
            delete process.env.NEXTAUTH_URL;
        } else {
            process.env.NEXTAUTH_URL = nextAuthUrl;
        }
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        name = require('./sessionCookie').SESSION_COOKIE_NAME;
    });
    return name;
};

describe('SESSION_COOKIE_NAME', () => {
    const originalNextAuthUrl = process.env.NEXTAUTH_URL;

    afterAll(() => {
        if (originalNextAuthUrl === undefined) {
            delete process.env.NEXTAUTH_URL;
        } else {
            process.env.NEXTAUTH_URL = originalNextAuthUrl;
        }
    });

    it('uses the __Secure- prefixed Auth.js default on https deployments', () => {
        expect(loadSessionCookieName('https://smasch.example.com')).toBe(
            '__Secure-authjs.session-token'
        );
    });

    it('uses the unprefixed Auth.js default on http (local dev)', () => {
        expect(loadSessionCookieName('http://localhost:3001')).toBe('authjs.session-token');
    });

    it('falls back to the unprefixed name when NEXTAUTH_URL is unset', () => {
        expect(loadSessionCookieName(undefined)).toBe('authjs.session-token');
    });
});
