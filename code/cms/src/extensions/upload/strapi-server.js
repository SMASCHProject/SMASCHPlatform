// Extend the upload plugin to include the is360 field on files.
//
// The content API routes of the upload plugin ship without policies, while `setupPermissions.js`
// enables `upload` and `destroy` for the authenticated role. Both are attached here, because a
// plugin's routes cannot be given a policy from the api folder.
const ROUTE_POLICIES = [
    { method: 'POST', path: '/', handler: 'content-api.upload', policy: 'global::can-upload-file' },
    {
        method: 'DELETE',
        path: '/files/:id',
        handler: 'content-api.destroy',
        policy: 'global::can-delete-file'
    }
];

const matches = (candidate, route) =>
    candidate.method === route.method &&
    candidate.path === route.path &&
    candidate.handler === route.handler;

module.exports = (plugin) => {
    const { routes } = plugin.routes['content-api'];

    // An upgrade that renames a route would otherwise leave it enabled and unguarded.
    const missing = ROUTE_POLICIES.filter(
        (candidate) => !routes.some((route) => matches(candidate, route))
    );
    if (missing.length > 0) {
        throw new Error(
            `[upload extension] No route for ${missing.map(({ method, path }) => `${method} ${path}`).join(', ')} -- refusing to boot without its policy.`
        );
    }

    plugin.routes['content-api'].routes = routes.map((route) => {
        const match = ROUTE_POLICIES.find((candidate) => matches(candidate, route));

        if (!match) {
            return route;
        }

        return {
            ...route,
            config: {
                ...route.config,
                policies: [...(route.config?.policies ?? []), match.policy]
            }
        };
    });

    return plugin;
};
