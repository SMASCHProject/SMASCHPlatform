import { NextRequest } from 'next/server';
import { withAuthorization } from './middlewares';

// Next 16 renamed the "middleware" file convention to "proxy".
function proxy(req: NextRequest) {
    return withAuthorization(req);
}

export const config = {
    // Skip all paths that should not be internationalized. This example skips the
    // folders "api", "_next" and all files with an extension (e.g. favicon.ico)
    matcher: ['/((?!api|_next|.*\\..*).*)']
};

export default proxy;
