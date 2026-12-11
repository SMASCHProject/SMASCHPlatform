'use strict';

const USER_UID = 'plugin::users-permissions.user';
const SCHOOL_UID = 'api::school.school';

// User and school lookups the policies share. Read through the query engine with `select`, so no
// password or reset token is pulled into memory.

/**
 * Loads the users a relation payload addresses, with the two fields the rules need:
 * `accountType` and the school. Deliberately with `select`, so no password or reset token is
 * pulled into memory — the query engine returns every column otherwise.
 *
 * @param {Array<string>} ids
 * @param {Array<string>} [extraFields] - further scalar columns a caller needs, e.g. `email`
 * @returns {Promise<Array<Object>>}
 */
function findUsersByIds(ids, extraFields = []) {
    if (!ids || ids.length === 0) {
        return Promise.resolve([]);
    }

    const numericIds = ids.filter((id) => /^\d+$/.test(id)).map(Number);
    const conditions = [{ documentId: { $in: ids } }];

    if (numericIds.length > 0) {
        conditions.unshift({ id: { $in: numericIds } });
    }

    return strapi.db.query(USER_UID).findMany({
        select: ['id', 'documentId', 'username', 'accountType', ...extraFields],
        where: conditions.length === 1 ? conditions[0] : { $or: conditions },
        populate: ['school']
    });
}

/**
 * The school a user belongs to. `ctx.state.user` carries the scalar fields only, so the relation
 * needs a lookup.
 *
 * @param {number} userId
 * @returns {Promise<Object|null>}
 */
async function findUserSchool(userId) {
    if (!userId) {
        return null;
    }
    const issuer = await strapi.db.query(USER_UID).findOne({
        select: ['id'],
        where: { id: userId },
        populate: ['school']
    });

    return issuer?.school ?? null;
}

/**
 * The schools a user may run a protopractice with: their own and its tandem schools. Mirrors the
 * create modal, where school 1 is `user.school` and school 2 comes from
 * `school1.tandemSchools` (`smasch-fe`, `PPStepParticipants.tsx`).
 *
 * @param {number} userId
 * @returns {Promise<{ownSchool: Object|null, allowedSchools: Array<Object>}>}
 */
async function findSchoolsForNewProtopractice(userId) {
    const ownSchool = await findUserSchool(userId);

    if (!ownSchool) {
        return { ownSchool: null, allowedSchools: [] };
    }

    const withTandems = await strapi.db.query(SCHOOL_UID).findOne({
        select: ['id', 'documentId'],
        where: { id: ownSchool.id },
        populate: ['tandemSchools']
    });

    return { ownSchool, allowedSchools: [ownSchool, ...(withTandems?.tandemSchools ?? [])] };
}

module.exports = { findUsersByIds, findUserSchool, findSchoolsForNewProtopractice };
