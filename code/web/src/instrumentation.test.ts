import { register } from './instrumentation';

describe('register', () => {
    const original = { ...process.env };

    beforeEach(() => {
        process.env.SECRET = 'a-secret';
        process.env.STRAPI_API_TOKEN = 'a-token';
    });

    afterEach(() => {
        process.env = { ...original };
    });

    it('passes when the required configuration is set', () => {
        expect(() => register()).not.toThrow();
    });

    it.each(['SECRET', 'STRAPI_API_TOKEN'])('names %s when it is empty', (name) => {
        process.env[name] = ' ';

        expect(() => register()).toThrow(name);
    });

    it('names every missing variable at once', () => {
        delete process.env.SECRET;
        delete process.env.STRAPI_API_TOKEN;

        expect(() => register()).toThrow(/SECRET[\s\S]*STRAPI_API_TOKEN/);
    });
});
