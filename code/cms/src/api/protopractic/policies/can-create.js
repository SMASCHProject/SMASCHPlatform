'use strict';

const { findProtopracticesForMember } = require('../../../features/policies/protopractic-checks');
const {
    findSchoolsForNewProtopractice,
    findUsersByIds
} = require('../../../features/policies/user-lookups');
const { readRelationReplacement } = require('../../../features/relations/readRelationReplacement');
const { isRecordId, someRecordHasId } = require('../../../features/relations/recordIds');

/* Guards `POST /api/protopractics`.
 *
 * The route is a `createCoreRouter` route with a custom controller and carried no policy at all,
 * while `setupPermissions.js` enables `create` for the authenticated role. `createProtopractice`
 * writes `base.owners`, `base.members` and `base.schools` straight from the body, so any
 * logged-in user could name anyone as owner or member of a protopractice of their making — and
 * `base.members` is what `can-manage-group-account` and `deleteGroupAccounts` authorise against,
 * which turned a free-form create into a way to reach foreign group accounts.
 *
 * The rules mirror the create modal (`smasch-fe`, `mapCreateProtopracticeFormToBody` and
 * `PPStepParticipants.tsx`), which sends:
 *   - `base.owners`  = the caller plus the first teacher of the tandem school
 *   - `base.members` = the caller plus the picked teachers of both schools (the pickers filter
 *                      `isPupilAccount` out; the group accounts of the new protopractice are
 *                      created by the service and added afterwards)
 *   - `base.schools` = `[user.school, tandemSchool]`, the tandem picked from
 *                      `user.school.tandemSchools`
 *   - `groupAccounts[].school` = one of those two schools
 * all as `{ set: [...] }` with numeric ids coerced to strings, and — unlike the update route —
 * in a flat body, not under `data`.
 *
 * Teachers are deliberately not restricted to the two schools: naming a stranger as member or
 * co-owner only hands out access to the caller's own protopractice, and the picker lists exactly
 * the members of the two schools anyway. Group accounts are restricted, because reaching one
 * means being able to rename it, reset its password and delete it:
 *   - as owner never — an owner passes `is-pp-owner` and `can-create-group-accounts`, which
 *     would let a pupil login administrate the protopractice and its other group accounts
 *     (`can-update` refuses the same promotion)
 *   - as member only when its school takes part and no other protopractice lists it yet; the
 *     frontend never sends one, but an orphaned account of a participating school may be
 *     re-attached this way
 * Every named owner and member has to exist; an unknown id cannot be classified and would
 * otherwise surface as a 500 from the Document Service.
 *
 * Returning false makes Strapi answer 403; a throw would surface as a 500.
 */
module.exports = async (ctx, config, { strapi }) => {
    const user = ctx.state.user;

    if (!user) {
        return false;
    }

    // Mirrors the overview screen, which hides the create flow from group accounts.
    if (user.accountType === 'pupils_group') {
        strapi.log.warn(`can-create: group account ${user.id} tried to create a protopractice`);
        return false;
    }

    // The custom `create` controller hands `ctx.request.body` to the service unwrapped, so the
    // relations sit at the top level here, not under `data` as on the core update route.
    const body = ctx.request.body ?? {};
    const base = body.base;

    if (!base) {
        strapi.log.warn(`can-create: user ${user.id} sent no base`);
        return false;
    }

    const ownerIds = readRelationReplacement(base.owners);
    const memberIds = readRelationReplacement(base.members);
    const schoolIds = readRelationReplacement(base.schools);

    if (!ownerIds || !memberIds || !schoolIds) {
        strapi.log.warn(
            `can-create: user ${user.id} sent owners, members or schools in a form this policy ` +
                'cannot check (expected `{ set: [...] }` or a plain id array)'
        );
        return false;
    }

    // Nobody creates a protopractice they do not administrate themselves.
    if (!ownerIds.some((id) => isRecordId(user, id))) {
        strapi.log.warn(
            `can-create: user ${user.id} is not among the owners of the new protopractice`
        );
        return false;
    }

    const { ownSchool, allowedSchools } = await findSchoolsForNewProtopractice(user.id);

    if (!ownSchool) {
        strapi.log.warn(`can-create: user ${user.id} has no school`);
        return false;
    }

    if (!schoolIds.some((id) => isRecordId(ownSchool, id))) {
        strapi.log.warn(
            `can-create: user ${user.id} left their own school out of the new protopractice`
        );
        return false;
    }

    // Everything downstream — which group accounts may be created, renamed and deleted — hangs
    // off `base.schools`, so it may only name the caller's school and its tandems.
    const foreignSchoolId = schoolIds.find((id) => !someRecordHasId(allowedSchools, id));

    if (foreignSchoolId !== undefined) {
        strapi.log.warn(
            `can-create: user ${user.id} named school ${foreignSchoolId}, which is neither their ` +
                'own school nor a tandem school of it'
        );
        return false;
    }

    const groupAccounts = Array.isArray(body.groupAccounts) ? body.groupAccounts : [];
    const accountWithForeignSchool = groupAccounts.find((groupAccount) => {
        const ids = readRelationReplacement(groupAccount?.school);
        return !ids || ids.length !== 1 || !schoolIds.includes(ids[0]);
    });

    if (accountWithForeignSchool !== undefined) {
        strapi.log.warn(
            `can-create: user ${user.id} tried to create a group account for a school that does ` +
                'not take part in the protopractice'
        );
        return false;
    }

    const namedIds = [...new Set([...ownerIds, ...memberIds])];
    const people = await findUsersByIds(namedIds);
    const findPerson = (id) => people.find((person) => isRecordId(person, id));
    const unknownId = namedIds.find((id) => !findPerson(id));

    if (unknownId !== undefined) {
        strapi.log.warn(
            `can-create: user ${user.id} named ${unknownId} as owner or member, who does not exist`
        );
        return false;
    }

    const pupilGroupOwnerId = ownerIds.find((id) => findPerson(id).accountType === 'pupils_group');

    if (pupilGroupOwnerId !== undefined) {
        strapi.log.warn(
            `can-create: user ${user.id} tried to make group account ${pupilGroupOwnerId} an ` +
                'owner of the new protopractice'
        );
        return false;
    }

    const pupilGroups = memberIds
        .map(findPerson)
        .filter((member) => member.accountType === 'pupils_group');

    for (const pupilGroup of pupilGroups) {
        if (!pupilGroup.school || !schoolIds.some((id) => isRecordId(pupilGroup.school, id))) {
            strapi.log.warn(
                `can-create: user ${user.id} tried to pull group account ${pupilGroup.id} of a ` +
                    'school outside the protopractice into it'
            );
            return false;
        }

        // A group account already working in another protopractice is not free to be claimed:
        // that is the planting step that made `PUT /group-account/:id` reachable for it.
        const otherProtopractices = await findProtopracticesForMember(pupilGroup.id);

        if (otherProtopractices.length > 0) {
            strapi.log.warn(
                `can-create: user ${user.id} tried to claim group account ${pupilGroup.id}, ` +
                    `which belongs to ${otherProtopractices.length} other protopractice(s)`
            );
            return false;
        }
    }

    return true;
};
