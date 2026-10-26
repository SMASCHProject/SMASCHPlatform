// Query hardening for the user reads (GET /users/:id and GET /users/me).
//
// Only `populate` survives, reduced to an allowlist of dot paths. Everything else is dropped:
// the stock `fetch(id, query)` ANDs the id with the caller's `where`, so
// `?filters[email][$startsWith]=a` turns a single-record read into a 200/404 oracle, and a
// filter nested inside `populate` does the same for populated relations (`school.members`).

const { allowlistPopulate } = require('../queries/populateAllowlist');

/** What the frontend populates on a user (`fetchUsers.ts`, `addDefaultPopulateToQueryOptions`). */
const USER_POPULATE = [
    'school',
    'school.galleryImages',
    'profilePicture',
    'spokenLanguages',
    'spokenLanguages.localizations',
    'subjects',
    'subjects.localizations',
    'job',
    'additionalRole',
    'interests'
];

/**
 * The own record additionally carries the first level of the own school. `school.members` rows
 * are reduced afterwards (`stripForeignUserFields`); nothing below them is populatable, so
 * tandem schools come without their members.
 */
const ME_POPULATE = [
    ...USER_POPULATE,
    'school.spokenLanguages',
    'school.interestsMedia',
    'school.visionMedia',
    'school.motivationMedia',
    'school.members',
    'school.tandemSchools',
    'school.interests',
    'school.vision',
    'school.motivation'
];

/**
 * Builds the query the stock user handlers get to see.
 *
 * @param {Object} query - `ctx.query`
 * @param {Array<string>} allowlist
 * @returns {Object}
 */
function restrictUserQuery(query, allowlist) {
    const populate = allowlistPopulate(query?.populate, allowlist);
    return populate ? { populate } : {};
}

module.exports = {
    USER_POPULATE,
    ME_POPULATE,
    restrictUserQuery
};
