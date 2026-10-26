const { register } = require('../../src/index');

// The admin-only routes. Registered as type `admin`, so the admin auth strategy applies; in an
// api's routes folder they would be content-api routes, open to every logged-in frontend user
// whose role has the action ticked.

const registeredRoutes = () => {
    const routes = jest.fn();
    register({ strapi: { server: { routes } } });
    expect(routes).toHaveBeenCalledTimes(1);
    return routes.mock.calls[0][0];
};

describe('admin routes', () => {
    it('are registered as admin routes', () => {
        expect(registeredRoutes().type).toBe('admin');
    });

    it.each([
        ['/pp-template/newLocale', 'api::pp-template.pp-template.newLocale'],
        ['/tab-copy/to-locales', 'api::tab.tab-copy.copyToLocales']
    ])('%s requires an authenticated admin with content-manager rights', (path, handler) => {
        const route = registeredRoutes().routes.find((candidate) => candidate.path === path);

        expect(route).toMatchObject({ method: 'POST', handler });
        expect(route.config.policies[0]).toBe('admin::isAuthenticatedAdmin');
        expect(route.config.policies[1]).toMatchObject({ name: 'admin::hasPermissions' });
        expect(route.config.policies[1].config.actions.length).toBeGreaterThan(0);
    });
});
