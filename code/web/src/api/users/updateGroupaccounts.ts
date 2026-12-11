'use server';

import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import {
    RCreateGroupAccountBody,
    RProtopractice,
    RUpdateGroupAccountBody
} from '../../types/Protopractice';
import { deleteFromCMS } from '../deleteFromCMS';
import { postToCMS } from '../postToCMS';
import { putToCMS } from '../putToCMS';

// The CMS rejects a taken username with a 400 and this exact message in `error.details` (the
// slot `requestToCMS` puts the real Strapi `error.message` in -- see its `!response.ok` branch).
const USERNAME_TAKEN = 'USERNAME_TAKEN';

const isUsernameTakenError = (status?: number, details?: string) =>
    status === 400 && details === USERNAME_TAKEN;

const updateGroupaccount = async (
    data: RUpdateGroupAccountBody
): Promise<{ success: boolean; error?: string; usernameTaken?: boolean }> => {
    const jwt = await getCurrentUserToken();

    if (!jwt) return { success: false, error: 'No JWT' };

    const { username, password } = data;
    const res = await putToCMS<unknown>({
        id: data.id.toString(),
        endpoint: Endpoint.GROUP_ACCOUNTS,
        jwt,
        body: JSON.stringify({ username, password: password === '' ? undefined : password })
    });

    // Always a non-empty error on failure: EditGroupAccountsModal only checks `error`.
    if (!res || res.error)
        return {
            success: false,
            error: res?.error?.message ?? 'Error updating group account',
            usernameTaken: isUsernameTakenError(res?.error?.status, res?.error?.details)
        };
    return { success: true };
};

const createGroupAccounts = async (
    protopracticeId: string,
    groupAccounts: RCreateGroupAccountBody[]
): Promise<{ updatedPP?: RProtopractice; error?: string; usernameTaken?: boolean }> => {
    const jwt = await getCurrentUserToken();

    if (!jwt) return { error: 'No JWT' };

    const res = await postToCMS<RProtopractice>({
        endpoint: Endpoint.GROUP_ACCOUNTS,
        jwt,
        body: JSON.stringify({ protopracticeId, groupAccounts })
    });

    if (!res || res.error)
        return {
            error: res?.error?.message ?? 'Error creating group account',
            usernameTaken: isUsernameTakenError(res?.error?.status, res?.error?.details)
        };
    return { updatedPP: res.data ? res.data : undefined };
};

const deleteGroupAccount = async (
    accountId: number
): Promise<{ success: boolean; error?: string }> => {
    const jwt = await getCurrentUserToken();

    if (!jwt) return { success: false, error: 'No JWT' };

    const res = await deleteFromCMS({
        id: accountId.toString(),
        endpoint: Endpoint.GROUP_ACCOUNTS,
        jwt
    });

    // Always a non-empty error on failure: EditGroupAccountsModal only checks `error`.
    if (!res || res.error)
        return { success: false, error: res?.error?.message ?? 'Error deleting group account' };
    return { success: true };
};

export { createGroupAccounts, deleteGroupAccount, updateGroupaccount };
