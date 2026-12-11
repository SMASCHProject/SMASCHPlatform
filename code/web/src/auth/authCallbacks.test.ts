import type { Session, User } from 'next-auth';
import type { JWT } from 'next-auth/jwt';
import { jwtCallback, sessionCallback } from './authCallbacks';

/*
Guards the browser boundary of the auth setup. The session callback's return value is what
/api/auth/session serializes to the client, and it used to hand out the whole token user --
including the Strapi jwt, readable by any script on the page. Only the id may cross that line;
the jwt is read server-side through getToken() (authSession.ts).
*/

const STRAPI_JWT = 'strapi-jwt-secret-value';

const tokenUser: User = { id: '7', jwt: STRAPI_JWT };

const buildToken = (user?: User): JWT => ({ user }) as JWT;

const buildSession = (): Session =>
    ({
        // Deliberately polluted incoming session: nothing but the id may survive.
        user: { id: 'stale-id', name: 'Alex Beispiel', email: 'alex.beispiel@example.org', jwt: STRAPI_JWT },
        expires: '2026-09-22T00:00:00.000Z'
    }) as unknown as Session;

describe('sessionCallback', () => {
    it('exposes only the user id -- never the Strapi jwt', () => {
        const result = sessionCallback({ session: buildSession(), token: buildToken(tokenUser) });

        expect(result.user).toEqual({ id: '7' });
        expect(Object.keys(result.user)).toEqual(['id']);
    });

    it('does not leak the Strapi jwt anywhere in the serialized session', () => {
        const result = sessionCallback({ session: buildSession(), token: buildToken(tokenUser) });

        const serialized = JSON.stringify(result);
        expect(serialized).not.toContain(STRAPI_JWT);
        expect(serialized).not.toContain('"jwt"');
    });

    it('preserves the session expiry', () => {
        const result = sessionCallback({ session: buildSession(), token: buildToken(tokenUser) });

        expect(result.expires).toBe('2026-09-22T00:00:00.000Z');
    });

    it('falls back to an empty id when the token carries no user', () => {
        const result = sessionCallback({ session: buildSession(), token: buildToken(undefined) });

        expect(result.user).toEqual({ id: '' });
    });
});

describe('jwtCallback', () => {
    it('stores the user in the token payload at sign-in', () => {
        const token = jwtCallback({ token: {} as JWT, user: tokenUser });

        expect(token.user).toEqual({ id: '7', jwt: STRAPI_JWT });
    });

    it('keeps the stored user on subsequent calls without a user', () => {
        const token = jwtCallback({ token: buildToken(tokenUser), user: undefined });

        expect(token.user).toEqual({ id: '7', jwt: STRAPI_JWT });
    });
});
