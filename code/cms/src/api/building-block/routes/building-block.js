/*
 * Two policies: `can-edit-block-content` for what everybody taking part writes (group accounts
 * included), `can-moderate-block-content` for approving, container settings, meetings and the
 * 360 video (no group accounts). tests/unit/api/building-block/routes.test.js pins the split.
 */
module.exports = {
    routes: [
        // Building Block Reflection Question:
        {
            method: 'POST',
            path: '/building-block/add-answer',
            handler: 'building-block.postAnswer',
            config: {
                policies: ['api::building-block.can-edit-block-content'],
                middlewares: []
            }
        },
        // Building Block Meeting:
        {
            method: 'POST',
            path: '/building-block/add-meeting',
            handler: 'building-block.addMeeting',
            config: {
                policies: ['api::building-block.can-moderate-block-content'],
                middlewares: []
            }
        },
        {
            method: 'PUT',
            path: '/building-block/edit-meeting',
            handler: 'building-block.updateMeeting',
            config: {
                policies: ['api::building-block.can-moderate-block-content'],
                middlewares: []
            }
        },
        {
            method: 'DELETE',
            path: '/building-block/delete-meeting',
            handler: 'building-block.deleteMeeting',
            config: {
                policies: ['api::building-block.can-moderate-block-content'],
                middlewares: []
            }
        },
        // Building Block Post-It Board:
        {
            method: 'POST',
            path: '/building-block/add-postit',
            handler: 'building-block.postPostit',
            config: {
                policies: ['api::building-block.can-edit-block-content'],
                middlewares: []
            }
        },
        {
            method: 'DELETE',
            path: '/building-block/delete-postit',
            handler: 'building-block.deletePostit',
            config: {
                policies: ['api::building-block.can-edit-block-content'],
                middlewares: []
            }
        },
        {
            method: 'PUT',
            path: '/building-block/approve-postit',
            handler: 'building-block.approvePostit',
            config: {
                policies: ['api::building-block.can-moderate-block-content'],
                middlewares: []
            }
        },

        // Building Block Post-It Board:
        {
            method: 'POST',
            path: '/building-block/add-post',
            handler: 'building-block.postPost',
            config: {
                policies: ['api::building-block.can-edit-block-content'],
                middlewares: []
            }
        },
        {
            method: 'PUT',
            path: '/building-block/approve-post',
            handler: 'building-block.approvePost',
            config: {
                policies: ['api::building-block.can-moderate-block-content'],
                middlewares: []
            }
        },
        {
            method: 'DELETE',
            path: '/building-block/delete-post',
            handler: 'building-block.deletePost',
            config: {
                policies: ['api::building-block.can-edit-block-content'],
                middlewares: []
            }
        },
        {
            method: 'POST',
            path: '/building-block/add-comment',
            handler: 'building-block.postComment',
            config: {
                policies: ['api::building-block.can-edit-block-content'],
                middlewares: []
            }
        },

        // Building Block 360 Video:
        {
            method: 'POST',
            path: '/building-block/upload-360-video',
            handler: 'building-block.upload360Video',
            config: {
                policies: ['api::building-block.can-moderate-block-content'],
                middlewares: []
            }
        },

        // Settings
        {
            method: 'PUT',
            path: '/settings/postit',
            handler: 'building-block.updatePostItSettings',
            config: {
                policies: ['api::building-block.can-moderate-block-content'],
                middlewares: []
            }
        },
        {
            method: 'PUT',
            path: '/settings/rf',
            handler: 'building-block.updateReflectionQuestionSettings',
            config: {
                policies: ['api::building-block.can-moderate-block-content'],
                middlewares: []
            }
        },
        {
            method: 'PUT',
            path: '/settings/post',
            handler: 'building-block.updatePostBoardSettings',
            config: {
                policies: ['api::building-block.can-moderate-block-content'],
                middlewares: []
            }
        }
    ]
};
