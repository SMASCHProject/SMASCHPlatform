const { reduceSchoolForViewer } = require('../../api/school/services/readScope');
const {
    SchoolRelation,
    findUserForVisibility,
    schoolRelation,
    canViewUser,
    stripForeignUserFields
} = require('../../features/policies/user-visibility');
const {
    USER_POPULATE,
    ME_POPULATE,
    restrictUserQuery
} = require('../../features/users/restrictUserQuery');
const { setSchoolEditRights } = require('../../features/users/setSchoolEditRights');
const { updateOwnProfile } = require('../../features/users/updateOwnProfile');

/*
The only two ways to write a user account, each with its own allowlist: the own profile, and a
school admin changing a colleague's rights. They replace `PUT /users/:id` and `PUT /full-user/:id`,
which took any non-locked field for any target the policy let through.
*/
const USER_WRITE_ROUTES = [
    {
        method: 'PUT',
        path: '/users/me',
        handler: 'user.updateMe',
        config: { prefix: '' }
    },
    {
        method: 'PUT',
        path: '/users/:id/school-edit-rights',
        handler: 'user.setSchoolEditRights',
        config: { prefix: '', policies: ['global::can-set-school-edit-rights'] }
    }
];

/**
 * Stock routes that get a policy of ours. A plugin's routes cannot be given one from the api
 * folder, so it is attached here (the same as in the upload extension).
 */
const ROUTE_POLICIES = [
    {
        method: 'POST',
        path: '/auth/change-password',
        handler: 'auth.changePassword',
        policy: 'global::can-change-password'
    }
];

const matchesRoute = (candidate, route) =>
    candidate.method === route.method &&
    candidate.path === route.path &&
    candidate.handler === route.handler;

const withRoutePolicies = (routes) => {
    // An upgrade that renames a route would otherwise leave it enabled and unguarded.
    const missing = ROUTE_POLICIES.filter(
        (candidate) => !routes.some((route) => matchesRoute(candidate, route))
    );
    if (missing.length > 0) {
        throw new Error(
            `[users-permissions extension] No route for ${missing.map(({ method, path }) => `${method} ${path}`).join(', ')} -- refusing to boot without its policy.`
        );
    }

    return routes.map((route) => {
        const match = ROUTE_POLICIES.find((candidate) => matchesRoute(candidate, route));
        return match
            ? {
                  ...route,
                  config: {
                      ...route.config,
                      policies: [...(route.config?.policies ?? []), match.policy]
                  }
              }
            : route;
    });
};

/**
 * The own school as `/users/me` returns it. Its members are colleagues and its tandem schools are
 * tandems by definition; with the relation fixed, the rules only read the viewer's `id` and
 * `accountType`, both already on the authenticated user. A tandem school the viewer may not read
 * keeps its name only, like on the school routes (`visibleSchoolsFilter`).
 */
const restrictOwnSchool = (school, viewer) => ({
    ...school,
    ...(Array.isArray(school.members)
        ? {
              members: school.members.map((member) =>
                  stripForeignUserFields(member, viewer, SchoolRelation.SAME)
              )
          }
        : {}),
    ...(Array.isArray(school.tandemSchools)
        ? {
              tandemSchools: school.tandemSchools.map((tandem) =>
                  reduceSchoolForViewer(tandem, viewer, SchoolRelation.TANDEM)
              )
          }
        : {})
});

const requireStockAction = (plugin, action) => {
    const handler = plugin.controllers.user[action];
    if (typeof handler !== 'function') {
        // Failing the boot beats silently serving the unhardened stock action after an upgrade.
        throw new Error(
            `[users-permissions extension] Expected plugin.controllers.user.${action} to be a function -- refusing to boot without the read hardening.`
        );
    }
    return handler;
};

// plugin::users-permissions
module.exports = (plugin) => {
    const stockUserFindOne = requireStockAction(plugin, 'findOne');
    const stockUserMe = requireStockAction(plugin, 'me');

    // GET /users and GET /users/count both accept `filters`, so either one would enumerate email
    // addresses, and the frontend calls neither. `user.find` is still enabled in
    // setupPermissions.js, because Strapi checks it before populating any relation to users;
    // `user.count` stays disabled. Replacing the handlers closes both routes whatever the
    // permission says.
    plugin.controllers.user.find = (ctx) => ctx.forbidden();
    plugin.controllers.user.count = (ctx) => ctx.forbidden();

    // Stock `PUT /users/:id` writes any field of any user, `password` and `role` included, and
    // carries no policy. The permission is off; the 403 keeps it closed if someone ticks it.
    plugin.controllers.user.update = (ctx) => ctx.forbidden();

    plugin.controllers.user.updateMe = updateOwnProfile;
    plugin.controllers.user.setSchoolEditRights = setSchoolEditRights;

    // Another user's record: only when the profile visibility allows it (404 otherwise, so the
    // answer does not confirm the account exists), reduced to what the caller may see. The
    // rules live in features/policies/user-visibility.js.
    plugin.controllers.user.findOne = async (ctx) => {
        const viewerId = ctx.state.user?.id;

        // API tokens carry no user to decide visibility for, and the frontend never reads users
        // with one.
        if (!viewerId) {
            ctx.forbidden();
            return;
        }

        const [viewer, target] = await Promise.all([
            findUserForVisibility(viewerId),
            findUserForVisibility(ctx.params.id)
        ]);
        const relation = schoolRelation(viewer, target);

        if (!target || !canViewUser(viewer, target, relation)) {
            ctx.notFound('User not found');
            return;
        }

        ctx.query = restrictUserQuery(ctx.query, USER_POPULATE);
        await stockUserFindOne(ctx);

        // Stock findOne answers an unknown user id with a 204 (Koa turns the null body into
        // one) instead of a 404.
        if (ctx.body == null) {
            ctx.notFound('User not found');
            return;
        }

        // The target's school is populated by the stock handler, past the school read scope.
        const body = stripForeignUserFields(ctx.body, viewer, relation);
        ctx.body = body.school
            ? { ...body, school: reduceSchoolForViewer(body.school, viewer, relation) }
            : body;
    };

    // The own record stays complete; the colleagues under `school.members` and the tandem schools
    // do not.
    plugin.controllers.user.me = async (ctx) => {
        ctx.query = restrictUserQuery(ctx.query, ME_POPULATE);
        await stockUserMe(ctx);

        const school = ctx.body?.school;
        if (!school || typeof school !== 'object') {
            return;
        }

        ctx.body = { ...ctx.body, school: restrictOwnSchool(school, ctx.state.user) };
    };

    // In front of the stock routes: `PUT /users/:id` would otherwise take `/users/me` as id `me`.
    plugin.routes['content-api'].routes = [
        ...USER_WRITE_ROUTES,
        ...withRoutePolicies(plugin.routes['content-api'].routes)
    ];

    return plugin;
};
