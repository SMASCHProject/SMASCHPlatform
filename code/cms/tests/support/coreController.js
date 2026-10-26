const qs = require('qs');

/**
 * Test doubles for controllers built with `createCoreController`.
 *
 * Usage, before requiring the controller (the variable must start with `mock` for jest.mock):
 *
 *     const mockCore = createMockCore();
 *     jest.mock('@strapi/strapi', () => ({
 *         factories: {
 *             createCoreController: (uid, config) => Object.setPrototypeOf(config(), mockCore)
 *         }
 *     }));
 */

/** The options of Strapi's query middleware (`@strapi/core/dist/middlewares/query.js`). */
const STRAPI_QS_OPTIONS = { strictNullHandling: true, arrayLimit: 100, depth: 20 };

/**
 * The core controller's prototype: the helpers `findWithScope` calls answer like Strapi's with
 * nothing to strip, the stock actions are plain mocks.
 *
 * @returns {Object}
 */
const createMockCore = () => ({
    validateQuery: jest.fn(() => Promise.resolve()),
    sanitizeQuery: jest.fn((ctx) => Promise.resolve(ctx.query)),
    sanitizeOutput: jest.fn((data) => Promise.resolve(data)),
    transformResponse: jest.fn((data, meta) => ({ data, meta })),
    find: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn()
});

/**
 * Gives `ctx` a `query` that behaves like Koa's under Strapi: assigning serializes with qs,
 * reading parses again with Strapi's options. A plain object would hide what that round trip does
 * to a query -- `$in` lists over 100 entries come back as objects, empty ones vanish.
 *
 * @param {Object} ctx
 * @param {Object} [query]
 * @returns {Object} ctx
 */
function withKoaQuery(ctx, query = {}) {
    let querystring = qs.stringify(query);
    Object.defineProperty(ctx, 'query', {
        enumerable: true,
        get: () => qs.parse(querystring, STRAPI_QS_OPTIONS),
        set: (value) => {
            querystring = qs.stringify(value);
        }
    });
    return ctx;
}

module.exports = { createMockCore, withKoaQuery };
