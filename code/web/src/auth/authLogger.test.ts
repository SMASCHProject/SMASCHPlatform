import { mockLogger } from '../tests';
import { authLogger } from './authLogger';

const authError = (type: string) => Object.assign(new Error('boom'), { type });

describe('authLogger', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    /** An old cookie after a change of SECRET is common locally and harmless: one line, no stack. */
    it('reports an unreadable session cookie as a short warning', () => {
        authLogger?.error?.(authError('JWTSessionError'));

        expect(mockLogger().warn).toHaveBeenCalledWith(expect.stringContaining('SECRET'));
        expect(mockLogger().error).not.toHaveBeenCalled();
    });

    /** A wrong password is logged by loginWithCredentials; a second entry with a stack is noise. */
    it('stays silent on a failed login', () => {
        authLogger?.error?.(authError('CredentialsSignin'));

        expect(mockLogger().error).not.toHaveBeenCalled();
        expect(mockLogger().warn).not.toHaveBeenCalled();
    });

    it('logs every other error in full', () => {
        const error = authError('CallbackRouteError');
        authLogger?.error?.(error);

        expect(mockLogger().error).toHaveBeenCalledWith({ err: error }, expect.any(String));
        expect(mockLogger().warn).not.toHaveBeenCalled();
    });
});
