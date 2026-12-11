'use server';

import { Endpoint } from '../../../constants';
import { requireApiToken } from '../../auth/apiToken';
import { RCreateUserBody } from '../../types/User';
import { postToCMS } from '../postToCMS';

/*
Only reports whether the registration worked. Strapi answers with `{ user }`, or with
`{ jwt, user }` -- a fresh login token -- when email confirmation is disabled in the CMS; neither
may reach the signup screen, which is a client component.
*/
const createUser = async (data: RCreateUserBody): Promise<{ ok: boolean; error?: string }> => {
    try {
        const res = await postToCMS<unknown>({
            endpoint: Endpoint.REGISTER,
            jwt: requireApiToken(),
            body: JSON.stringify(data)
        });

        return res.data ? { ok: true } : { ok: false, error: res.error?.message };
    } catch (error) {
        return { ok: false, error: (error as Error).message };
    }
};

export { createUser };
