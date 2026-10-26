const extendUpload = require('../../../src/extensions/upload/strapi-server');

/* The upload plugin's content-API routes ship without policies; the extension attaches them. */

const stockRoutes = () => [
    { method: 'POST', path: '/', handler: 'content-api.upload', config: { auth: {} } },
    { method: 'GET', path: '/files', handler: 'content-api.find', config: {} },
    { method: 'DELETE', path: '/files/:id', handler: 'content-api.destroy', config: {} }
];

const makePlugin = (routes = stockRoutes()) => ({ routes: { 'content-api': { routes } } });

const routeFor = (plugin, method, path) =>
    plugin.routes['content-api'].routes.find(
        (route) => route.method === method && route.path === path
    );

describe('upload extension', () => {
    it('guards POST / with can-upload-file', () => {
        const plugin = extendUpload(makePlugin());

        expect(routeFor(plugin, 'POST', '/').config).toEqual({
            auth: {},
            policies: ['global::can-upload-file']
        });
    });

    it('guards DELETE /files/:id with can-delete-file', () => {
        const plugin = extendUpload(makePlugin());

        expect(routeFor(plugin, 'DELETE', '/files/:id').config.policies).toEqual([
            'global::can-delete-file'
        ]);
    });

    it('keeps policies a route already carries', () => {
        const routes = stockRoutes();
        routes[0].config.policies = ['plugin::existing'];

        const plugin = extendUpload(makePlugin(routes));

        expect(routeFor(plugin, 'POST', '/').config.policies).toEqual([
            'plugin::existing',
            'global::can-upload-file'
        ]);
    });

    it('leaves the other routes alone', () => {
        const plugin = extendUpload(makePlugin());

        expect(routeFor(plugin, 'GET', '/files').config).toEqual({});
    });

    // A renamed route after an upgrade would otherwise stay enabled without its policy.
    it('refuses to boot when a guarded route is missing', () => {
        const routes = stockRoutes().filter((route) => route.handler !== 'content-api.destroy');

        expect(() => extendUpload(makePlugin(routes))).toThrow(/DELETE \/files\/:id/);
    });
});
