import { User as NextAuthUser } from 'next-auth';

declare module 'next-auth' {
    /**
     * Returned by `authorize()` and persisted in the encrypted session cookie payload (see the
     * `jwt` callback in `auth.config.ts`). Never sent to the browser.
     */
    interface User extends NextAuthUser {
        jwt?: string;
    }

    /**
     * Returned by `useSession` / `auth()` and served to the browser via `/api/auth/session`.
     * Deliberately contains only the user id: the Strapi jwt would otherwise be readable by any
     * script on the page. Server code that needs it goes through `authSession.ts`.
     */
    interface Session {
        user: {
            id: string;
        };
    }
}

declare module 'next-auth/jwt' {
    /** The decrypted session cookie payload, as returned by `getToken()`. */
    interface JWT {
        user?: NextAuthUser;
    }
}
