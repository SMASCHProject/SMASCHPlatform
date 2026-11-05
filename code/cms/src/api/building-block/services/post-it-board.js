'use strict';

const { blockError } = require('../../../features/building-blocks/errors');
const { mutateBlock } = require('../../../features/building-blocks/mutateBlock');
const ops = require('../../../features/building-blocks/ops');
const { UID } = require('../../../features/building-blocks/registry');

/**
 * Post-it board: creating, approving and deleting post-its.
 *
 * All three return the section — it owns `post_its`, and the frontend slots it into its state via
 * `section.id === postItSection.id`.
 */

/** POST /building-block/add-postit — returns the section. */
const addPostItToBoard = ({
    locale,
    tabId,
    bbId,
    containerId,
    sectionId,
    authorId,
    postit,
    isApproved
}) => {
    if (!authorId || !postit) throw blockError('IDS_INCOMPLETE', 'POSTIT_DATA_INCOMPLETE');

    const newPostIt = {
        author: { set: [{ id: authorId }] },
        // A post-it carries either text or an image. The image lives in the scalar `imageUrl`, so
        // the payload's type decides the target field.
        ...(typeof postit === 'object' ? { postItText: postit } : { imageUrl: postit }),
        date: new Date(),
        isApproved
    };

    return mutateBlock({
        tabId,
        locale,
        block: UID.POST_IT_BOARD,
        into: 'post_its',
        ids: { bbId, containerId, sectionId },
        op: ops.append(newPostIt)
    });
};

/** PUT /building-block/approve-postit — returns the section. */
const approvePostItFromBoard = ({ locale, tabId, bbId, containerId, sectionId, postItId }) =>
    mutateBlock({
        tabId,
        locale,
        block: UID.POST_IT_BOARD,
        into: 'post_its',
        ids: { bbId, containerId, sectionId, postItId },
        op: ops.patch({ isApproved: true })
    });

/**
 * DELETE /building-block/delete-postit — ids arrive from the query, so as strings.
 * `authorize` is the controller's rule on the author (`mayRemoveEntry`).
 */
const deletePostItFromBoard = ({
    locale,
    tabId,
    bbId,
    containerId,
    sectionId,
    postItId,
    authorize
}) =>
    mutateBlock({
        tabId,
        locale,
        block: UID.POST_IT_BOARD,
        into: 'post_its',
        ids: { bbId, containerId, sectionId, postItId },
        op: ops.remove(),
        authorize
    });

module.exports = { addPostItToBoard, approvePostItFromBoard, deletePostItFromBoard };
