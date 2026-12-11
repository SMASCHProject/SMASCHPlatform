const path = require('path');

/**
 * The name Strapi gives its content API token strategy, read from Strapi itself so a test ctx
 * carries what a real token request carries. It was renamed once (`api-token` →
 * `content-api-token`) and a hand-written name in the tests kept the school controller's token
 * check passing while it let no real token through.
 *
 * The file is not in `@strapi/admin`'s `exports`, hence the path. If an upgrade moves it, this
 * require fails — which is the point: check the strategy name again.
 */
const contentApiTokenStrategy = require(
    path.join(
        __dirname,
        '../../node_modules/@strapi/admin/dist/server/server/src/strategies/content-api-token.js'
    )
).default;

const API_TOKEN_STRATEGY = contentApiTokenStrategy.name;

module.exports = { API_TOKEN_STRATEGY };
