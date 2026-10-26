module.exports = {
    commentsLifecycles({ strapi }) {
        strapi.db.lifecycles.subscribe({
            models: ['plugin::comments.comment'],
            afterCreate(event) {
                // Check if state is not empty
                if (Object.keys(event.state).length > 0) {
                    // TODO: Notify users
                }
            }
        });
    }
};
