/**
 * @jest-environment node
 *
 * next/server needs the fetch globals (Request/Response), which jsdom does not provide -- Node's
 * environment does.
 */
import { NextRequest } from 'next/server';
import { auth } from '../auth/auth.config';
import { withAuthorization } from './withAuthorization';
import { withI18n } from './withI18n';

/*
The gate used to read the Strapi jwt via getCurrentUserToken() to decide whether someone is
logged in. That value no longer exists in the client-facing session, so the gate now keys on
`session.user.id`. This pins the redirect rules: public pages pass through, everything else needs
a session with an id that has not expired.

jest.setup.js mocks this module globally -- here the real gate runs. withI18n is created by
next-intl at module load and next-intl/middleware is globally mocked to a bare jest.fn(), so the
module is replaced here.
*/
jest.unmock('./withAuthorization');
jest.mock('../auth/auth.config', () => ({ auth: jest.fn() }));
jest.mock('./withI18n', () => ({ withI18n: jest.fn() }));

const authMock = auth as unknown as jest.Mock;
const withI18nMock = withI18n as unknown as jest.Mock;

const I18N_RESPONSE = { marker: 'i18n-response' };

const buildRequest = (pathname: string) =>
    new NextRequest(new URL(pathname, 'http://localhost:3001'));

const inOneHour = () => new Date(Date.now() + 3_600_000).toISOString();
const oneHourAgo = () => new Date(Date.now() - 3_600_000).toISOString();

const expectRedirectToLogin = (response: unknown, from: string) => {
    const location = (response as Response).headers.get('location');
    expect((response as Response).status).toBe(307);
    expect(location).not.toBeNull();
    const url = new URL(location as string);
    expect(url.pathname).toBe('/login');
    expect(url.searchParams.get('from')).toBe(from);
};

describe('withAuthorization', () => {
    beforeEach(() => {
        withI18nMock.mockReturnValue(I18N_RESPONSE);
    });

    describe('public pages', () => {
        it.each(['/de/login', '/en/signup', '/pl/privacy', '/imprint'])(
            'lets %s through without a session',
            async (pathname) => {
                authMock.mockResolvedValue(null);
                const request = buildRequest(pathname);

                const response = await withAuthorization(request);

                expect(response).toBe(I18N_RESPONSE);
                expect(withI18nMock).toHaveBeenCalledWith(request);
            }
        );
    });

    describe('private pages', () => {
        it('redirects to /login?from=… when there is no session', async () => {
            authMock.mockResolvedValue(null);

            const response = await withAuthorization(buildRequest('/de/schools'));

            expectRedirectToLogin(response, '/de/schools');
            expect(withI18nMock).not.toHaveBeenCalled();
        });

        it('redirects when the session carries no user id', async () => {
            authMock.mockResolvedValue({ user: {}, expires: inOneHour() });

            const response = await withAuthorization(buildRequest('/de/protopractices/3'));

            expectRedirectToLogin(response, '/de/protopractices/3');
        });

        it('redirects when the session is expired, even with a user id', async () => {
            authMock.mockResolvedValue({ user: { id: '7' }, expires: oneHourAgo() });

            const response = await withAuthorization(buildRequest('/de/schools'));

            expectRedirectToLogin(response, '/de/schools');
            expect(withI18nMock).not.toHaveBeenCalled();
        });

        it('passes through to withI18n with a valid session', async () => {
            authMock.mockResolvedValue({ user: { id: '7' }, expires: inOneHour() });

            const request = buildRequest('/de/schools');
            const response = await withAuthorization(request);

            expect(response).toBe(I18N_RESPONSE);
            expect(withI18nMock).toHaveBeenCalledWith(request);
        });

        it('passes through when the session has a user id but no expiry', async () => {
            authMock.mockResolvedValue({ user: { id: '7' } });

            const response = await withAuthorization(buildRequest('/de/schools'));

            expect(response).toBe(I18N_RESPONSE);
        });

        it('keeps the query in from, so a QR code still opens its tab after the login', async () => {
            authMock.mockResolvedValue(null);

            const response = await withAuthorization(
                buildRequest('/de/protopractices/3?tab=t1&subtab=s2')
            );

            expectRedirectToLogin(response, '/de/protopractices/3?tab=t1&subtab=s2');
        });

        it('also guards paths without a locale prefix', async () => {
            authMock.mockResolvedValue(null);

            const response = await withAuthorization(buildRequest('/schools'));

            expectRedirectToLogin(response, '/schools');
        });

        it('does not treat a private path that merely starts with a public one as public', async () => {
            // The regex is anchored on both ends -- /login-history is not the login page.
            authMock.mockResolvedValue(null);

            const response = await withAuthorization(buildRequest('/de/login-history'));

            expectRedirectToLogin(response, '/de/login-history');
        });
    });
});
