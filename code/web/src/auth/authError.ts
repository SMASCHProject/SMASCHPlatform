import { StrapiError } from '../types/General';

/*
Login-error vocabulary shared by the credentials providers. Deliberately free of next-auth
imports: auth.config.ts cannot be loaded under Jest (next-auth is ESM), so anything that needs a
unit test has to live outside it.
*/

const UNCONFIRMED_EMAIL_MESSAGE = 'email is not confirmed';

export const isUnconfirmedEmailError = (error?: StrapiError<unknown>): boolean =>
    [error?.details, error?.message].some(
        (value) => typeof value === 'string' && value.includes(UNCONFIRMED_EMAIL_MESSAGE)
    );
