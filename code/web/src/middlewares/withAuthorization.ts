import { NextRequest, NextResponse } from 'next/server';
import { ROUTES } from '../../constants';
import { auth } from '../auth/auth.config';
import { locales } from '../dictionaries';
import { withI18n } from './withI18n';

const publicPages = [
    ROUTES.Signup,
    ROUTES.Login,
    ROUTES.ConfirmationSent,
    ROUTES.ResendConfirmation,
    ROUTES.ResetPassword,
    ROUTES.Privacy,
    ROUTES.Imprint
];

const withAuthorization = async (request: NextRequest) => {
    const publicPathnameRegex = RegExp(
        `^(/(${locales.join('|')}))?(${publicPages.join('|')})$`,
        'i'
    );

    const isPublicPage = publicPathnameRegex.test(request.nextUrl.pathname);

    const session = await auth();
    const isSessionExpired = session?.expires && new Date(session.expires).getTime() < Date.now();

    if (!isPublicPage && (!session?.user?.id || isSessionExpired)) {
        // We are logged out and want to open a main app screen. The query goes along: a QR code
        // addresses its tab there (`?tab=…&subtab=…`). The hash never reaches the server.
        const url = new URL(ROUTES.Login, request.url);
        url.searchParams.append('from', `${request.nextUrl.pathname}${request.nextUrl.search}`);
        return NextResponse.redirect(url);
    }
    return withI18n(request);
};

export { withAuthorization };
