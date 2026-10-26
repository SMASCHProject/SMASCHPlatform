'use server';

import { Endpoint, getStrapiEndpoint } from '../../../constants';
import { requireApiToken } from '../../auth/apiToken';
import { requireCurrentUserToken } from '../../auth/authSession';
import { ROwnProfileBody, RUser, SchoolEditRights } from '../../types/User';
import { postToCMS } from '../postToCMS';
import { putToCMS } from '../putToCMS';
import { requestToCMS } from '../requestToCMS';

/*
Always the caller's own record: `PUT /users/me` takes the id from the session, so there is no id to
pass -- and none to get wrong.
*/
export const updateOwnProfile = async (data: ROwnProfileBody) => {
    const jwt = await requireCurrentUserToken();
    return await putToCMS<RUser>({
        endpoint: Endpoint.ME,
        jwt,
        body: JSON.stringify(data)
    });
};

/*
School admins only (CMS policy `can-set-school-edit-rights`). The CMS answers with the three fields
that changed, never the colleague's full record.
*/
export const setSchoolEditRights = async (userId: number, schoolEditRights: SchoolEditRights) => {
    const jwt = await requireCurrentUserToken();
    return await requestToCMS<Pick<RUser, 'id' | 'documentId' | 'schoolEditRights'>>({
        url: `${getStrapiEndpoint(Endpoint.USERS)}/${userId}/school-edit-rights`,
        method: 'PUT',
        accessToken: jwt,
        body: JSON.stringify({ schoolEditRights })
    });
};

export const changeUserPassword = async (
    oldPassword: string,
    newPassword: string,
    newPasswordAgain: string
) => {
    const jwt = await requireCurrentUserToken();

    const { data, error } = await postToCMS<RUser>({
        endpoint: Endpoint.CHANGE_PASSWORD,
        body: JSON.stringify({
            currentPassword: oldPassword,
            password: newPassword,
            passwordConfirmation: newPasswordAgain
        }),
        jwt
    });

    if (error) {
        const isWrongPasswordError = error.details === 'The provided current password is invalid';
        const isSamePasswordError =
            error.details === 'Your new password must be different than your current password';
        const newPasswordsDoNotMatchError = error.details === 'Passwords do not match';
        return {
            data,
            error: isWrongPasswordError
                ? 'wrong_pw'
                : isSamePasswordError
                  ? 'same_pw'
                  : newPasswordsDoNotMatchError
                    ? 'no_match'
                    : error
        };
    } else return { data, error };
};

// Throws without an API token; LoginCard shows its error snackbar then.
export const onUserForgotPassword = async (userEmail: string) => {
    const jwt = requireApiToken();

    const response = await requestToCMS<{ ok: boolean }>({
        url: getStrapiEndpoint(Endpoint.FORGOT_PASSWORD),
        method: 'POST',
        body: JSON.stringify({ email: userEmail }),
        accessToken: jwt
    });

    if (response.error) {
        return {
            ok: false,
            error: new Error(
                `Network request failed with statuscode ${response.error.status}: ${response.error.message}`
            )
        };
    } else return response;
};

export const resetUserPassword = async (
    resetCode: string,
    newPassword: string
): Promise<{ ok: boolean; error?: Error }> => {
    let jwt: string;
    try {
        jwt = requireApiToken();
    } catch (error) {
        return { ok: false, error: error as Error };
    }

    // Strapi answers with `{ jwt, user }` -- a fresh login token. The screen only needs to know
    // whether the reset worked, so neither the token nor the user record leave the server.
    const response = await requestToCMS<{ jwt: string; user: RUser }>({
        url: getStrapiEndpoint(Endpoint.RESET_PASSWORD),
        method: 'POST',
        body: JSON.stringify({
            code: resetCode,
            password: newPassword,
            passwordConfirmation: newPassword
        }),
        accessToken: jwt
    });

    if (response.error) {
        return {
            ok: false,
            error: new Error(
                `Network request failed with statuscode ${response.error.status}: ${response.error.message}`
            )
        };
    }
    return { ok: true };
};
