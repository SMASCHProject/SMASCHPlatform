'use strict';

const { blockError } = require('../../../features/building-blocks/errors');
const { mutateBlock } = require('../../../features/building-blocks/mutateBlock');
const ops = require('../../../features/building-blocks/ops');
const { UID } = require('../../../features/building-blocks/registry');

/**
 * Container settings of the three board types.
 *
 * Previously three files of ~120 lines each that differed only in the block UID and the name of the
 * container field — and in three differently broken id comparisons: `rf-settings.js` looked the
 * container up with the raw value and wrote it back with the `parseInt`-normalised one.
 *
 * What goes back is the `settings` object itself, not the container. That is a contract with the
 * frontend: `postitSettings.ts` and its two neighbours hand `res.data` straight to
 * `setContainerSettings` without mapping, and `getUserContainerPermissions` reads
 * `isVisibleSchool1` and `isEditableSchool1` from it. Were the container returned, all flags would
 * be `undefined` — content would be hidden from pupil groups without any error showing.
 */
const updateContainerSettings = (block) => async (settingsData) => {
    const { locale, tabId, bbId, containerId, settings } = settingsData ?? {};

    // Without this check a request without `settings` empties the field — previously unguarded.
    if (!settings) {
        throw blockError('IDS_INCOMPLETE', 'SETTINGS_DATA_INCOMPLETE');
    }

    const container = await mutateBlock({
        tabId,
        locale,
        block,
        into: 'settings',
        ids: { bbId, containerId },
        op: ops.set(settings)
    });

    return container.settings;
};

module.exports = {
    updatePostBoardSettings: updateContainerSettings(UID.POST_BOARD),
    updatePostItSettings: updateContainerSettings(UID.POST_IT_BOARD),
    updateReflectionQuestionSettings: updateContainerSettings(UID.REFLECTION_QUESTION)
};
