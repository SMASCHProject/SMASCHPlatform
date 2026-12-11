const USER_UID = 'plugin::users-permissions.user';

/**
 * Usernames are unique across all users, and MySQL compares them through a case- and
 * accent-insensitive collation. `sensitivity: 'base'` is the closest JavaScript match, so a name
 * that only differs in case or accents from an existing one is reported rather than failing the
 * insert later.
 */
const sameName = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }) === 0;

/**
 * The requested names that cannot be created: already used by any user (teacher or group
 * account), or requested more than once in the same batch. Run before creating anything — the
 * create paths add accounts one by one, and a collision in the middle used to leave the earlier
 * accounts created but never attached to a protopractice.
 *
 * @param {Array<string>} usernames
 * @param {{ excludeUserId?: number|string }} [options] - the account being renamed
 * @returns {Promise<Array<string>>} the colliding names as requested, each once
 */
async function findTakenUsernames(usernames, { excludeUserId } = {}) {
    const names = (usernames ?? []).filter((name) => typeof name === 'string' && name !== '');
    if (names.length === 0) {
        return [];
    }

    const where = { username: { $in: names } };
    const existing = await strapi.db.query(USER_UID).findMany({
        select: ['username'],
        where: excludeUserId ? { ...where, id: { $ne: excludeUserId } } : where
    });
    const existingNames = existing.map(({ username }) => username);

    const taken = names.filter(
        (name, index) =>
            existingNames.some((existingName) => sameName(existingName, name)) ||
            names.some((other, otherIndex) => otherIndex !== index && sameName(other, name))
    );

    return [...new Set(taken)];
}

module.exports = { findTakenUsernames };
