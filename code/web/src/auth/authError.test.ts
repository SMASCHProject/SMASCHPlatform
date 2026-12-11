import { isUnconfirmedEmailError } from './authError';

/*
Guards the login error path. requestToCMS derives `details` from the response body and leaves it
undefined whenever that body is not JSON (proxy 502, empty body, rate-limit HTML), so reading
`.includes` off it threw a TypeError inside NextAuth's authorize -- a 500 instead of a credentials
error. `details` is typed `any`, so tsc cannot catch that.
*/
describe('isUnconfirmedEmailError', () => {
    it('matches the message requestToCMS copies into details', () => {
        expect(
            isUnconfirmedEmailError({
                name: 'RequestFailedError',
                status: 400,
                message: 'Request failed with status code 400',
                details: 'Your account email is not confirmed'
            })
        ).toBe(true);
    });

    it('matches the message when details is missing', () => {
        expect(
            isUnconfirmedEmailError({
                name: 'ApplicationError',
                status: 400,
                message: 'Your account email is not confirmed'
            })
        ).toBe(true);
    });

    it('returns false for an unrelated error', () => {
        expect(
            isUnconfirmedEmailError({
                name: 'ApplicationError',
                status: 400,
                message: 'Invalid identifier or password',
                details: 'Invalid identifier or password'
            })
        ).toBe(false);
    });

    // The regression: a non-JSON error body leaves details undefined.
    it('returns false instead of throwing when details is undefined', () => {
        expect(
            isUnconfirmedEmailError({
                name: 'RequestFailedError',
                status: 502,
                message: 'Request failed with status code 502',
                details: undefined
            })
        ).toBe(false);
    });

    // Strapi's own error shape carries an object here, which has no .includes either.
    it('returns false instead of throwing when details is an object', () => {
        expect(
            isUnconfirmedEmailError({
                name: 'ApplicationError',
                status: 400,
                message: 'Invalid identifier or password',
                details: {}
            })
        ).toBe(false);
    });

    it('returns false without an error at all', () => {
        expect(isUnconfirmedEmailError(undefined)).toBe(false);
    });
});
