'use strict';

const { mapBlockError } = require('../../../features/building-blocks/errors');
const {
    updatePostBoardSettings,
    updatePostItSettings,
    updateReflectionQuestionSettings
} = require('../services/container-settings');
const { addMeeting, updateMeeting, deleteMeeting } = require('../services/meeting-board');
const {
    addPostToBoard,
    approvePostFromBoard,
    deletePostFromBoard,
    addCommentToBoard
} = require('../services/post-board');
const {
    addPostItToBoard,
    approvePostItFromBoard,
    deletePostItFromBoard
} = require('../services/post-it-board');
const { addAnswerToReflectionQuestion } = require('../services/reflection-question');
const { upload360Video } = require('../services/video-360');

/**
 * The author of a new answer, post-it, post or comment is the caller.
 * Prevents users from naming anyone else as the author.
 */
const withCallerAsAuthor = (ctx) => ({ ...ctx.request.body, authorId: ctx.state.user?.id });

/**
 * Runs an operation and maps its error onto HTTP.
 */
const respond = async (ctx, run) => {
    try {
        ctx.send(await run());
    } catch (error) {
        const { status, message, code } = mapBlockError(error);

        if (status >= 500) {
            strapi.log.error(`building-block ${code}: ${message}`, error?.details);
        }
        ctx.throw(status, message);
    }
};

module.exports = {
    // Reflection question
    async postAnswer(ctx) {
        await respond(ctx, () => addAnswerToReflectionQuestion(withCallerAsAuthor(ctx)));
    },

    // Post-it board
    async postPostit(ctx) {
        await respond(ctx, () => addPostItToBoard(withCallerAsAuthor(ctx)));
    },

    async approvePostit(ctx) {
        await respond(ctx, () => approvePostItFromBoard(ctx.request.body));
    },

    // The three DELETE routes carry their parameters in the query, where every id is a string.
    // Normalising them happens in the module, not here.
    async deletePostit(ctx) {
        await respond(ctx, () => deletePostItFromBoard(ctx.request.query));
    },

    // Meeting board
    async addMeeting(ctx) {
        await respond(ctx, () => addMeeting(ctx.request.body));
    },

    async updateMeeting(ctx) {
        await respond(ctx, () => updateMeeting(ctx.request.body));
    },

    async deleteMeeting(ctx) {
        await respond(ctx, () => deleteMeeting(ctx.request.query));
    },

    // Post board
    async postPost(ctx) {
        await respond(ctx, () => addPostToBoard(withCallerAsAuthor(ctx)));
    },

    async approvePost(ctx) {
        await respond(ctx, () => approvePostFromBoard(ctx.request.body));
    },

    async deletePost(ctx) {
        await respond(ctx, () => deletePostFromBoard(ctx.request.query));
    },

    async postComment(ctx) {
        await respond(ctx, () => addCommentToBoard(withCallerAsAuthor(ctx)));
    },

    // Container settings. What goes back is the settings object itself — a contract with the
    // frontend, which takes it into its state without mapping.
    async updatePostItSettings(ctx) {
        await respond(ctx, () => updatePostItSettings(ctx.request.body));
    },

    async updateReflectionQuestionSettings(ctx) {
        await respond(ctx, () => updateReflectionQuestionSettings(ctx.request.body));
    },

    async updatePostBoardSettings(ctx) {
        await respond(ctx, () => updatePostBoardSettings(ctx.request.body));
    },

    // 360 video
    async upload360Video(ctx) {
        await respond(ctx, () => upload360Video(ctx.request.body));
    }
};
