'use strict';

const { findProtopracticeForTab, isProtopracticeParticipant } = require('./protopractic-checks');
const { isPupilGroup } = require('./user-visibility');
const { isTeachersOnlyTab } = require('../../api/tab/services/readScope');

/**
 * The rule behind both building-block policies. Every one of the 15 routes carries the tab, and
 * `tab` has no back-reference to its protopractice, so the protopractice is resolved through
 * `findProtopracticeForTab` (main tabs and subtabs). Then:
 *
 * - The caller takes part in it, as owner or member — `getUserContainerPermissions` in the
 *   frontend lets Admin and Member write, and group accounts are members. Platform admins are not
 *   exempt: the frontend gives them `GuestSuperAdmin`, which is read-only.
 * - It is not finished; a finished protopractice is `ProtopracticePOV.Preview`.
 * - A tab of no protopractice (a pp-template's) is rejected, matching template content being
 *   preview-only.
 * - `allowPupilGroups: false` (moderation: approving, container settings, meetings, the 360
 *   video) refuses group accounts outright. The frontend offers those controls to the Admin and
 *   Member POVs only, never to `PupilsGroup`; container settings in particular hold the
 *   `isEditableSchool*`/`isVisibleSchool*` flags that lock a group out of a container.
 * - A group account never writes into a teachers-only tab (`isTeachersOnlyTab`). The reads
 *   hide those tabs from it, but a documentId may still be known (an old response, a teacher's
 *   link), and a write response would hand back the section it wrote into.
 *
 * Not mirrored: the per-container `isEditableSchool1/2` lock for group accounts. It needs the
 * container's position and the group's school, i.e. the frontend's container logic twice; the
 * remaining exposure is a group writing into a container of its own protopractice.
 *
 * Returns false to deny (403); throwing would surface as a 500.
 *
 * @param {Object} ctx
 * @param {Object} strapi
 * @param {Object} options
 * @param {string} options.policy - the policy name, for the log
 * @param {boolean} options.allowPupilGroups
 * @returns {Promise<boolean>}
 */
async function authorizeBlockWrite(ctx, strapi, { policy, allowPupilGroups }) {
    const user = ctx.state.user;
    // 12 endpoints carry the ids in the body, the three DELETE routes in the query.
    const tabId = ctx.request.body?.tabId ?? ctx.request.query?.tabId;

    // Without a user or a tab there is nothing to authorise against.
    if (!user || !tabId) {
        return false;
    }

    if (!allowPupilGroups && isPupilGroup(user)) {
        strapi.log.warn(`${policy}: user ${user.id} is a group account`);
        return false;
    }

    const protopractice = await findProtopracticeForTab(tabId);

    if (!protopractice) {
        strapi.log.warn(`${policy}: tab ${tabId} belongs to no protopractice (template or orphan)`);
        return false;
    }

    if (protopractice.isFinished) {
        strapi.log.warn(`${policy}: protopractice ${protopractice.documentId} is finished`);
        return false;
    }

    if (!isProtopracticeParticipant({ protopractice, user })) {
        strapi.log.warn(
            `${policy}: user ${user.id} does not take part in protopractice ${protopractice.documentId}`
        );
        return false;
    }

    if (isPupilGroup(user) && (await isTeachersOnlyTab(tabId))) {
        strapi.log.warn(`${policy}: group account ${user.id} on teachers-only tab ${tabId}`);
        return false;
    }

    return true;
}

/**
 * Who removes a post or post-it: teachers any (they moderate), a group account only its own.
 * "Own" means the group account, not the pupil: the whole group shares the login. Checked on the
 * addressed item (`authorize` in mutateBlock), which a policy does not see.
 *
 * @param {Object} user - `ctx.state.user`
 * @param {Object|undefined} item - the post or post-it, with its `author` populated
 * @returns {boolean}
 */
const mayRemoveEntry = (user, item) => !isPupilGroup(user) || item?.author?.id === user?.id;

/**
 * Whether a new post or post-it keeps the approval flag it was sent with. A group account never
 * approves its own entries: approving is moderation, closed to it (`can-moderate-block-content`).
 *
 * @param {Object} user - `ctx.state.user`
 * @returns {boolean}
 */
const mayApproveOwnEntry = (user) => !isPupilGroup(user);

module.exports = { authorizeBlockWrite, mayApproveOwnEntry, mayRemoveEntry };
