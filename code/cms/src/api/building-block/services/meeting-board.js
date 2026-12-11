'use strict';

const { blockError } = require('../../../features/building-blocks/errors');
const { mutateBlock } = require('../../../features/building-blocks/mutateBlock');
const ops = require('../../../features/building-blocks/ops');
const { UID } = require('../../../features/building-blocks/registry');

/**
 * Meeting board: creating, editing and deleting meetings. All three return the container — it owns
 * `meetings`, and the frontend puts it into its state as a whole.
 *
 * The container field is called `meetingContainer` but points at the component
 * `bb-components.question-container`. That trap now lives in the registry rather than in three
 * files — the predecessors populated 9, 9 and 17 paths for the same block.
 */

/** POST /building-block/add-meeting — returns the container. */
const addMeeting = ({ locale, tabId, bbId, containerId, meeting }) => {
    if (!meeting) throw blockError('IDS_INCOMPLETE', 'MEETING_DATA_INCOMPLETE');

    return mutateBlock({
        tabId,
        locale,
        block: UID.MEETING,
        into: 'meetings',
        ids: { bbId, containerId },
        op: ops.append(meeting)
    });
};

/**
 * PUT /building-block/edit-meeting — returns the container.
 *
 * The meeting's id sits inside the payload rather than in a parameter of its own. It is lifted into
 * the ids here; normalising it happens in the module, as it does for every other id.
 */
const updateMeeting = ({ locale, tabId, bbId, containerId, meeting }) => {
    if (!meeting?.id) throw blockError('IDS_INCOMPLETE', 'MEETING_DATA_INCOMPLETE');

    return mutateBlock({
        tabId,
        locale,
        block: UID.MEETING,
        into: 'meetings',
        ids: { bbId, containerId, meetingId: meeting.id },
        op: ops.patch(meeting)
    });
};

/** DELETE /building-block/delete-meeting — ids arrive from the query, so as strings. */
const deleteMeeting = ({ locale, tabId, bbId, containerId, meetingId }) =>
    mutateBlock({
        tabId,
        locale,
        block: UID.MEETING,
        into: 'meetings',
        ids: { bbId, containerId, meetingId },
        op: ops.remove()
    });

module.exports = { addMeeting, updateMeeting, deleteMeeting };
