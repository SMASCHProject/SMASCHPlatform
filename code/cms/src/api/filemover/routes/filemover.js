module.exports = {
    routes: [
        {
            method: 'POST',
            path: '/moveFilesToFolder',
            handler: 'filemover.moveFilesToFolder',
            config: {
                // permission is enabled for the authenticated role.
                policies: ['api::filemover.can-move-files'],
                middlewares: []
            }
        }
    ]
};
