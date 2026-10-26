'use strict';

const {
    findProtopracticeWithRelations
} = require('../../../features/policies/protopractic-checks');
const { findUsersByIds } = require('../../../features/policies/user-lookups');
const { readRelationReplacement } = require('../../../features/relations/readRelationReplacement');
const { isRecordId, someRecordHasId } = require('../../../features/relations/recordIds');

/* Which fields of a protopractice may be written through `PUT /api/protopractics/:id`.
 *
 * `is-pp-owner` answers *who* may write; this policy answers *what*. Being an owner used to mean
 * free access to every relation of the record: `tabs`, `base.owners`, `base.members`,
 * `base.schools`.
 *
 * `tabs` is the worst of them. The relation is unidirectional, so connecting a foreign
 * protopractice's tab here puts that tab under two protopractices — and the tab is the only
 * thing the buildingblock routes carry, so `findProtopracticeForTab` would have to decide which
 * one to authorise against (it now refuses to, see `protopractic-checks.js`). The frontend never
 * writes `tabs`: the only PUT bodies it builds are the four `mapUpdateProtopracticeForm`
 * mappers, which send `base` only, plus `{ isFinished }` from finish/continue.
 */
const LOCKED_FIELDS = ['tabs'];

/* The relations of `base` this policy reasons about. */
const RELATION_LISTS = ['schools', 'owners', 'members'];

/* The rules on `base`, each derived from what the frontend actually sends:
 *
 *  - all three lists have to be present. Strapi recreates a non-repeatable component that
 *    arrives without an `id`: `deleteOldComponents` drops the stored row and `createComponent`
 *    writes only what was sent (`@strapi/core`, `document-service/components.js`). A `base`
 *    without `owners` would therefore empty the owner list, and `base: null` removes the whole
 *    component — both bypass the rules below. Every mapper resends all three lists anyway.
 *
 *  - `schools` — must stay as it is. All four mappers resend the protopractice's own school
 *    list unchanged. Letting it change matters because everything else (which group accounts
 *    may be created, renamed or deleted) is authorised against it, and `can-create` bounds it
 *    to the caller's school and its tandems at creation time.
 *  - `owners` — may be reordered between the people who already take part (the admin/participant
 *    dropdown in `MemberList` promotes a member and demotes an owner, self-demotion included as
 *    long as another admin of that school remains). Nobody may be promoted in from outside, and
 *    the list may not be emptied — a protopractice without owners can never be administrated
 *    again, because `is-pp-owner` has nothing left to authorise against.
 *  - `members` — may gain teachers of the two participating schools (`AddMembersModal` offers
 *    exactly `school.members`) and may keep everyone who already takes part, which is how the
 *    mappers resend the existing group accounts. It may not gain a group account: those join a
 *    protopractice through `POST /group-account` only. Adding one here was the planting step
 *    that made `PUT /group-account/:id` and `deleteGroupAccounts` reach foreign pupils.
 */
module.exports = async (ctx, config, { strapi }) => {
    const user = ctx.state.user;
    // Core routes address documents, so this is a documentId.
    const documentId = ctx.params.id;

    if (!user || !documentId) {
        return false;
    }

    // Content API writes arrive as `{ data: … }`.
    const data = ctx.request.body?.data ?? {};
    const lockedFields = Object.keys(data).filter((field) => LOCKED_FIELDS.includes(field));

    if (lockedFields.length > 0) {
        strapi.log.warn(
            `can-update: user ${user.id} tried to write ${lockedFields.join(', ')} on protopractice ${documentId}`
        );
        return false;
    }

    const base = data.base;

    if (base === undefined) {
        // Nothing relational in the body — `{ isFinished }` lands here.
        return true;
    }

    if (base === null || typeof base !== 'object') {
        strapi.log.warn(
            `can-update: user ${user.id} tried to remove the base of protopractice ${documentId}`
        );
        return false;
    }

    const missingLists = RELATION_LISTS.filter((field) => base[field] === undefined);

    if (missingLists.length > 0) {
        strapi.log.warn(
            `can-update: user ${user.id} sent a base without ${missingLists.join(', ')} for ` +
                `protopractice ${documentId}; Strapi would recreate the component without them`
        );
        return false;
    }

    const protopractice = await findProtopracticeWithRelations(documentId);

    if (!protopractice?.base) {
        return false;
    }

    const storedOwners = protopractice.base.owners ?? [];
    const storedMembers = protopractice.base.members ?? [];
    const storedSchools = protopractice.base.schools ?? [];
    const participants = [...storedOwners, ...storedMembers];

    const schoolIds = readRelationReplacement(base.schools);
    const unchanged =
        schoolIds !== null &&
        schoolIds.length === storedSchools.length &&
        storedSchools.every((school) => schoolIds.some((id) => isRecordId(school, id)));

    if (!unchanged) {
        strapi.log.warn(
            `can-update: user ${user.id} tried to change the schools of protopractice ${documentId}`
        );
        return false;
    }

    const ownerIds = readRelationReplacement(base.owners);

    if (!ownerIds || ownerIds.length === 0) {
        strapi.log.warn(
            `can-update: user ${user.id} sent an empty or uncheckable owner list for protopractice ${documentId}`
        );
        return false;
    }

    const invalidOwnerId = ownerIds.find((id) => {
        const participant = participants.find((person) => isRecordId(person, id));
        return !participant || participant.accountType === 'pupils_group';
    });

    if (invalidOwnerId !== undefined) {
        strapi.log.warn(
            `can-update: user ${user.id} tried to make ${invalidOwnerId} an owner of ` +
                `protopractice ${documentId}, who is no teacher taking part in it`
        );
        return false;
    }

    const memberIds = readRelationReplacement(base.members);

    if (!memberIds) {
        strapi.log.warn(
            `can-update: user ${user.id} sent a member list this policy cannot check for ` +
                `protopractice ${documentId}`
        );
        return false;
    }

    const addedIds = memberIds.filter((id) => !someRecordHasId(participants, id));

    if (addedIds.length > 0) {
        const addedUsers = await findUsersByIds(addedIds);

        const rejectedId = addedIds.find((id) => {
            const added = addedUsers.find((candidate) => isRecordId(candidate, id));

            return (
                !added ||
                added.accountType === 'pupils_group' ||
                !added.school ||
                !storedSchools.some((school) => String(school.id) === String(added.school.id))
            );
        });

        if (rejectedId !== undefined) {
            strapi.log.warn(
                `can-update: user ${user.id} tried to add ${rejectedId} to protopractice ` +
                    `${documentId}, who is no teacher of one of its schools`
            );
            return false;
        }
    }

    return true;
};
