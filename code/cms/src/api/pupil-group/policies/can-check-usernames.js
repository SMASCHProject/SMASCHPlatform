const { isPupilGroup } = require('../../../features/policies/user-visibility');

/* Only teachers and platform admins set up group accounts, so only they may ask which names are
 * taken. An API token has no user and is refused as well. The answer reveals whether a username
 * exists, which the unique index and the stock registration reveal anyway.
 */
module.exports = (ctx, config, { strapi }) => {
    const user = ctx.state.user;

    if (!user) {
        return false;
    }

    if (isPupilGroup(user)) {
        strapi.log.warn(`can-check-usernames: group account ${user.id} is not allowed`);
        return false;
    }

    return true;
};
