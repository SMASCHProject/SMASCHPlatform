/**
 * The CMS API token, for requests without a session (its scope:
 * `docs/de/10-entwicklung/berechtigungen.md`, "API-Token"). Throws instead of returning an empty
 * token: `Authorization: Bearer ` would run as the CMS's public role, which is empty, and fail
 * there with a misleading error.
 *
 * Free of next-auth and `next/headers` on purpose: `loginWithCredentials` uses it, and the proxy
 * loads that through `auth.config.ts`. `STRAPI_API_TOKEN` has no `NEXT_PUBLIC_` prefix, so it is
 * never inlined into a client bundle.
 */
export const requireApiToken = (): string => {
    const apiToken = process.env.STRAPI_API_TOKEN;
    if (!apiToken) throw new Error('No API token');
    return apiToken;
};
