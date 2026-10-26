import type { Session, User } from 'next-auth';
import type { JWT } from 'next-auth/jwt';

/**
 * Persists the authenticated user (id + Strapi jwt) in the encrypted session cookie payload at
 * sign-in. On subsequent calls (no `user`), the stored payload is passed through unchanged.
 */
const jwtCallback = ({ token, user }: { token: JWT; user?: User | null }): JWT => {
    if (user) token.user = user;
    return token;
};

/**
 * Builds the session exposed to the browser via /api/auth/session. Must never include the
 * Strapi jwt -- server code reads it through getToken() instead (see authSession.ts).
 */
const sessionCallback = ({ session, token }: { session: Session; token: JWT }): Session => {
    return { ...session, user: { id: token.user?.id ?? '' } };
};

export { jwtCallback, sessionCallback };
