import { LoginError, toLoginError } from './loginUtils';

describe('toLoginError', () => {
    it.each(Object.values(LoginError))('keeps the known code %s', (code) => {
        expect(toLoginError(code)).toBe(code);
    });

    it.each([undefined, null, '', 'CredentialsSignin', 'configuration'])(
        'maps %p to unknown',
        (code) => {
            expect(toLoginError(code)).toBe(LoginError.Unknown);
        }
    );
});
