module.exports = {
    routes: [
        {
            method: 'PUT',
            path: '/group-account/:id',
            handler: 'pupil-group.update',
            config: {
                policies: ['api::pupil-group.can-manage-group-account'],
                middlewares: []
            }
        },
        {
            method: 'POST',
            path: '/group-account',
            handler: 'pupil-group.createAccounts',
            config: {
                policies: ['api::pupil-group.can-create-group-accounts'],
                middlewares: []
            }
        },
        {
            method: 'POST',
            path: '/group-account/usernames-taken',
            handler: 'pupil-group.usernamesTaken',
            config: {
                policies: ['api::pupil-group.can-check-usernames'],
                middlewares: []
            }
        },
        {
            method: 'DELETE',
            path: '/group-account/:id',
            handler: 'pupil-group.delete',
            config: {
                policies: ['api::pupil-group.can-manage-group-account'],
                middlewares: []
            }
        }
    ]
};
