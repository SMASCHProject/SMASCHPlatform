module.exports = {
    usersLifecycles({ strapi }) {
        strapi.db.lifecycles.subscribe({
            models: ['plugin::users-permissions.user']
        });
    }
};
