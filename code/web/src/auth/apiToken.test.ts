import { requireApiToken } from './apiToken';

/*
The CMS keeps its public role empty, so an empty token must never go out: `Authorization: Bearer `
would run as that role and fail in the CMS with a misleading 403.
*/
describe('requireApiToken', () => {
    const originalToken = process.env.STRAPI_API_TOKEN;

    afterEach(() => {
        process.env.STRAPI_API_TOKEN = originalToken;
    });

    it('returns the API token', () => {
        process.env.STRAPI_API_TOKEN = 'the-api-token';

        expect(requireApiToken()).toBe('the-api-token');
    });

    it.each([
        ['unset', undefined],
        ['empty', '']
    ])('throws when the token is %s', (_case, value) => {
        if (value === undefined) delete process.env.STRAPI_API_TOKEN;
        else process.env.STRAPI_API_TOKEN = value;

        expect(() => requireApiToken()).toThrow('No API token');
    });
});
