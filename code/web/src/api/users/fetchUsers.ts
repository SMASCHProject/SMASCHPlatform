'use server';

import { Endpoint } from '../../../constants';
import { getCurrentUserToken, requireCurrentUserToken } from '../../auth/authSession';
import { FetchUserInternalResponse, RUser, User, mapUser } from '../../types/User';
import { StrapiQueryOptions } from '../../utils';
import { fetchFromCMS } from '../fetchFromCMS';
import { toFetchFailure } from '../helpers';

// What `user.findOne` allowlists server-side (src/features/users/restrictUserQuery.js in the
// CMS) -- anything else in `populate` is silently dropped, so requesting more here would be
// misleading. Keep the two lists in sync with that file.
const USER_POPULATE = [
    'school',
    'school.galleryImages',
    'profilePicture',
    'spokenLanguages',
    'spokenLanguages.localizations',
    'subjects',
    'subjects.localizations',
    'job',
    'additionalRole',
    'interests'
];

/*
The default for `user.me` as well. The CMS additionally allows the first level of the own school
there (`school.members`, `school.tandemSchools`, the school texts and media), but no caller of
`fetchCurrentUser` reads any of it -- every page that shows the school fetches it on its own.
Requesting it by default made each current-user read (the client hook on every mount included)
load and filter every member of the school. Pass such paths as `populate` where one is needed.
*/
const addDefaultPopulateToQueryOptions = (
    options?: Partial<StrapiQueryOptions>
): StrapiQueryOptions => {
    if (options) {
        const { populate: customPopulate, ...otherOptions } = options;

        return {
            ...otherOptions,
            populate: Array.isArray(customPopulate)
                ? [...USER_POPULATE, ...customPopulate]
                : USER_POPULATE
        };
    }

    return {
        populate: USER_POPULATE
    };
};

export const fetchUser = async (
    userId: number | string,
    options?: Partial<StrapiQueryOptions>
): Promise<FetchUserInternalResponse> => {
    try {
        const queryOptions = addDefaultPopulateToQueryOptions(options);
        const jwt = await requireCurrentUserToken();

        const response = await fetchFromCMS<RUser>({
            endpoint: Endpoint.USERS,
            id: userId.toString(),
            queryOptions,
            jwt
        });

        if (response.error) return toFetchFailure(response.error);
        if (response.data === null) return { notFound: true };

        return { user: mapUser(response.data) };
    } catch (error) {
        return { error: { message: `Couldn't fetch user ${userId}: ${error}` } };
    }
};

/**
 * Returns one of four distinguishable results, so callers can tell "not logged in" from
 * "logged in but the CMS rejected us" from "transient failure":
 *
 *   { user }                             -- success
 *   { user: undefined }                  -- no session at all
 *   { user: undefined, sessionExpired }  -- session alive, but the embedded Strapi JWT is dead
 *   { user: undefined, error }           -- transient failure (CMS unreachable, non-401, no data)
 */
export const fetchCurrentUser = async (
    options?: Partial<StrapiQueryOptions>
): Promise<{
    user?: User;
    error?: { message: string; code?: number; details?: string };
    sessionExpired?: boolean;
}> => {
    const queryOptions = addDefaultPopulateToQueryOptions(options);
    const jwt = await getCurrentUserToken();

    // No session -- not logged in. Not an error condition.
    if (!jwt) {
        return { user: undefined };
    }

    const response = await fetchFromCMS<RUser>({
        endpoint: Endpoint.ME,
        queryOptions,
        jwt
    });

    // The NextAuth session is still alive (we had a jwt), but the CMS rejected it: the embedded
    // Strapi JWT is no longer valid (e.g. CMS secret rotated / reseeded). Signal callers to sign
    // out so the proxy can redirect protected routes to /login.
    if (response.error?.status === 401) {
        return { user: undefined, sessionExpired: true };
    }

    if (response.error || response.data === null) {
        return {
            user: undefined,
            error: {
                message: 'Could not fetch current user',
                code: response.error?.status,
                details: response.error?.details
            }
        };
    }

    // The own user is the aggregate here: an incomplete record is an error, not "logged out".
    try {
        return { user: mapUser(response.data) };
    } catch (e) {
        return { user: undefined, error: { message: `Could not map current user: ${e}` } };
    }
};
