'use strict';

const { blockError } = require('../../../features/building-blocks/errors');
const { mutateBlock } = require('../../../features/building-blocks/mutateBlock');
const ops = require('../../../features/building-blocks/ops');
const { UID } = require('../../../features/building-blocks/registry');

/**
 * Post board: creating, approving, deleting and commenting on posts.
 *
 * The four predecessor files came to 693 lines, four times spelling out the same pattern: read the
 * tab, find block and container by index, correlate the locales by position, fold back, write, look
 * the result up again. What remains is the actual change.
 *
 * The response level follows from the mutated field: `posts` belongs to the section, `comments`
 * belongs to the post. That is exactly what the frontend expects (`mapPostSection` and
 * `setCurrentPost` respectively).
 */

const required = (values, code) => {
    if (Object.values(values).some((value) => !value)) throw blockError('IDS_INCOMPLETE', code);
};

/** POST /building-block/add-post — returns the section. */
const addPostToBoard = ({ locale, tabId, bbId, containerId, sectionId, authorId, post }) => {
    required({ authorId, post }, 'POST_DATA_INCOMPLETE');

    // Built before the mutation: the same object goes into every locale. A `new Date()` inside the
    // operation would produce a different timestamp per language.
    const newPost = {
        author: { set: [{ id: authorId }] },
        media: post.media,
        links: post.links,
        // Comments come through add-comment only, which sets the caller as author.
        comments: [],
        isApproved: post.isApproved,
        date: new Date(),
        postTitle: post.postTitle,
        postText: post.postText
    };

    return mutateBlock({
        tabId,
        locale,
        block: UID.POST_BOARD,
        into: 'posts',
        ids: { bbId, containerId, sectionId },
        op: ops.append(newPost)
    });
};

/** PUT /building-block/approve-post — mutates the post, returns the section. */
const approvePostFromBoard = ({ locale, tabId, bbId, containerId, sectionId, postId }) =>
    mutateBlock({
        tabId,
        locale,
        block: UID.POST_BOARD,
        into: 'posts',
        ids: { bbId, containerId, sectionId, postId },
        op: ops.patch({ isApproved: true })
    });

/**
 * DELETE /building-block/delete-post — ids arrive from the query, so as strings.
 * `authorize` is the controller's rule on the author (`mayRemoveEntry`).
 */
const deletePostFromBoard = ({ locale, tabId, bbId, containerId, sectionId, postId, authorize }) =>
    mutateBlock({
        tabId,
        locale,
        block: UID.POST_BOARD,
        into: 'posts',
        ids: { bbId, containerId, sectionId, postId },
        op: ops.remove(),
        authorize
    });

/** POST /building-block/add-comment — returns the post. */
const addCommentToBoard = ({
    locale,
    tabId,
    bbId,
    containerId,
    sectionId,
    postId,
    authorId,
    comment
}) => {
    required({ authorId, comment }, 'COMMENT_DATA_INCOMPLETE');

    const newComment = {
        author: { set: [{ id: authorId }] },
        answerText: comment,
        date: new Date()
    };

    return mutateBlock({
        tabId,
        locale,
        block: UID.POST_BOARD,
        into: 'comments',
        ids: { bbId, containerId, sectionId, postId },
        op: ops.append(newComment)
    });
};

module.exports = {
    addPostToBoard,
    approvePostFromBoard,
    deletePostFromBoard,
    addCommentToBoard
};
