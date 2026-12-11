const USER_UID = 'plugin::users-permissions.user';

// Who may see and contact whom, mirroring what the frontend used to decide on its own
// (`canViewUserProfile` / `canContactUser` in smasch-fe `src/utils/user.ts`). The rules are pure
// functions over loaded rows so the user reads and, later, the protopractice, school and tab
// reads can apply the same definition.

const PUPILS_GROUP = 'pupils_group';

const SchoolRelation = Object.freeze({
    SAME: 'same',
    TANDEM: 'tandem',
    NONE: 'none'
});

/**
 * Fields a foreign caller never gets. The `private` attributes are already gone at this point
 * (the stock sanitizer removes them); these are public in the schema but still personal.
 */
const HIDDEN_FOREIGN_FIELDS = [
    'provider',
    'confirmed',
    'blocked',
    'hasSeenWelcome',
    'allowedToContact',
    'profileVisibility',
    'role'
];

/** What a pupil-group row keeps: `mapUser` derives the account type, management needs the school. */
const PUPIL_GROUP_FIELDS = ['id', 'documentId', 'username', 'accountType', 'school'];

/**
 * Exactly what the visibility rules need. `select` keeps password and tokens out of memory — the
 * query engine returns every column otherwise.
 */
const VISIBILITY_QUERY = {
    select: ['id', 'accountType', 'profileVisibility', 'allowedToContact'],
    populate: {
        school: {
            select: ['id', 'documentId'],
            populate: { tandemSchools: { select: ['id', 'documentId'] } }
        }
    }
};

const isNumericId = (id) => /^\d+$/.test(String(id));

/**
 * Loads a user with what the visibility rules need.
 *
 * @param {number|string} userId
 * @returns {Promise<Object|null>}
 */
function findUserForVisibility(userId) {
    if (!isNumericId(userId)) {
        return Promise.resolve(null);
    }

    return strapi.db
        .query(USER_UID)
        .findOne({ ...VISIBILITY_QUERY, where: { id: Number(userId) } });
}

/**
 * `findUserForVisibility` for many users in one query.
 *
 * @param {Array<number|string>} userIds
 * @returns {Promise<Array<Object>>}
 */
function findUsersForVisibility(userIds) {
    const ids = [...new Set(userIds.filter(isNumericId).map(Number))];
    if (ids.length === 0) {
        return Promise.resolve([]);
    }

    return strapi.db.query(USER_UID).findMany({ ...VISIBILITY_QUERY, where: { id: { $in: ids } } });
}

const isPupilGroup = (user) => user?.accountType === PUPILS_GROUP;

/** A platform admin (`accountType = admin`), not a school admin (`schoolEditRights`). */
const isPlatformAdmin = (user) => user?.accountType === 'admin';

const tandemIdsOf = (school) => (school?.tandemSchools ?? []).map(({ id }) => id);

/**
 * How the target's school relates to the viewer's. `tandemSchools` is one-directional
 * (`oneToMany` without `mappedBy`), so either school listing the other counts — as in the
 * frontend's `isUserFromTandemSchool`.
 *
 * @param {Object} viewer - loaded with `findUserForVisibility`
 * @param {Object} target - loaded with `findUserForVisibility`
 * @returns {string} one of SchoolRelation
 */
function schoolRelation(viewer, target) {
    const own = viewer?.school;
    const theirs = target?.school;

    if (!own?.id || !theirs?.id) {
        return SchoolRelation.NONE;
    }
    if (own.id === theirs.id) {
        return SchoolRelation.SAME;
    }
    if (tandemIdsOf(own).includes(theirs.id) || tandemIdsOf(theirs).includes(own.id)) {
        return SchoolRelation.TANDEM;
    }
    return SchoolRelation.NONE;
}

/**
 * @param {string} level - a privacy level (`nobody`, `school`, `school_and_tandem`, `everybody`)
 * @param {string} relation - one of SchoolRelation
 * @returns {boolean}
 */
function privacyLevelAllows(level, relation) {
    switch (level) {
        case 'everybody':
            return true;
        case 'school':
            return relation === SchoolRelation.SAME;
        case 'school_and_tandem':
            return relation !== SchoolRelation.NONE;
        default:
            // `nobody` and anything unknown: fail closed.
            return false;
    }
}

/**
 * Whether the viewer may open the target's profile. Pupil groups neither see profiles nor have
 * one.
 *
 * @param {Object} viewer
 * @param {Object} target
 * @param {string} relation - one of SchoolRelation
 * @returns {boolean}
 */
function canViewUser(viewer, target, relation) {
    if (!viewer?.id || !target?.id) {
        return false;
    }
    if (viewer.id === target.id) {
        return true;
    }
    if (isPupilGroup(viewer) || isPupilGroup(target)) {
        return false;
    }
    return privacyLevelAllows(target.profileVisibility, relation);
}

/**
 * Whether the viewer may contact the target — and therefore see the address.
 *
 * @param {Object} viewer
 * @param {Object} target - needs `allowedToContact` and `accountType`
 * @param {string} relation - one of SchoolRelation
 * @returns {boolean}
 */
function canContactUser(viewer, target, relation) {
    if (!viewer?.id || !target?.id || viewer.id === target.id) {
        return false;
    }
    if (isPupilGroup(viewer) || isPupilGroup(target)) {
        return false;
    }
    return privacyLevelAllows(target.allowedToContact, relation);
}

const pick = (row, keys) =>
    Object.fromEntries(keys.filter((key) => key in row).map((key) => [key, row[key]]));

/**
 * Reduces an already sanitized user row to what the viewer may see and adds the derived
 * `canContact` flag. The viewer's own row passes unchanged.
 *
 * @param {Object} row - a user row as the stock sanitizer returns it
 * @param {Object} viewer - loaded with `findUserForVisibility`
 * @param {string} relation - how the row's school relates to the viewer's (SchoolRelation)
 * @returns {Object}
 */
function stripForeignUserFields(row, viewer, relation) {
    if (!row || typeof row !== 'object' || row.id === viewer?.id) {
        return row;
    }

    if (isPupilGroup(row)) {
        return pick(row, PUPIL_GROUP_FIELDS);
    }

    const canContact = canContactUser(viewer, row, relation);
    const stripped = { ...row, canContact };

    HIDDEN_FOREIGN_FIELDS.forEach((field) => delete stripped[field]);
    if (!canContact) {
        delete stripped.email;
    }
    // MemberSection needs the rights of the caller's own colleagues, nobody else's.
    if (relation !== SchoolRelation.SAME) {
        delete stripped.schoolEditRights;
    }

    return stripped;
}

module.exports = {
    SchoolRelation,
    findUserForVisibility,
    findUsersForVisibility,
    isPupilGroup,
    isPlatformAdmin,
    schoolRelation,
    privacyLevelAllows,
    canViewUser,
    canContactUser,
    stripForeignUserFields
};
