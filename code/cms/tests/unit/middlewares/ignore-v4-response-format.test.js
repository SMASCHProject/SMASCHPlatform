const middlewares = require('../../../config/middlewares');
const ignoreV4ResponseFormat = require('../../../src/middlewares/ignore-v4-response-format');

/*
With `Strapi-Response-Format: v4`, the core controllers nest every entry under `attributes`. The
read controllers post-process the flat v5 shape (`toSummary`, `stripTabs`, `stripUsersInResponse`)
and found nothing to reduce in the nested one: a foreign protopractice came back in full, user rows
kept their emails. The header is dropped before any controller runs.
*/

const HEADER = 'strapi-response-format';

const run = async (headers) => {
    const ctx = { request: { headers }, headers };
    const next = jest.fn();
    await ignoreV4ResponseFormat({}, {})(ctx, next);
    return { ctx, next };
};

describe('ignore-v4-response-format', () => {
    it('drops the header and continues', async () => {
        const { ctx, next } = await run({ [HEADER]: 'v4', accept: 'application/json' });

        expect(ctx.headers).toEqual({ accept: 'application/json' });
        expect(next).toHaveBeenCalled();
    });

    it('leaves a request without the header untouched', async () => {
        const { ctx, next } = await run({ accept: 'application/json' });

        expect(ctx.headers).toEqual({ accept: 'application/json' });
        expect(next).toHaveBeenCalled();
    });

    it('is registered as a global middleware', () => {
        expect(middlewares).toContain('global::ignore-v4-response-format');
    });
});
