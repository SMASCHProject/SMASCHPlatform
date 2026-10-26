'use strict';

const { blockError } = require('../../../features/building-blocks/errors');
const { mutateBlock } = require('../../../features/building-blocks/mutateBlock');
const ops = require('../../../features/building-blocks/ops');
const { UID } = require('../../../features/building-blocks/registry');

/**
 * 360 video: attaching the uploaded video to the block.
 *
 * The only handler setting a field directly on the block — its path is empty. The block id arrives
 * as `blockId` here instead of `bbId`; that quirk lives in the registry and is invisible to the
 * caller.
 */

/**
 * POST /building-block/upload-360-video
 *
 * The frontend does not read the response (`router.refresh()` reloads instead), but it has to be a
 * JSON body: `requestToCMS` only treats DELETE with 204 as bodiless and would report an empty POST
 * body as a parse error.
 */
const upload360Video = async ({ locale, tabId, blockId, videoId }) => {
    if (!videoId) throw blockError('IDS_INCOMPLETE', 'VIDEO_DATA_INCOMPLETE');

    await mutateBlock({
        tabId,
        locale,
        block: UID.VIDEO_360,
        into: 'video',
        ids: { blockId },
        op: ops.set(videoId)
    });

    return { success: true };
};

module.exports = { upload360Video };
