const {
    SchoolRelation,
    isPlatformAdmin,
    isPupilGroup,
    privacyLevelAllows
} = require('../../../features/policies/user-visibility');

/**
 * Every path the frontend populates on a school: the `Full` and `Basic` variants of
 * `fetchSchools.ts`, plus `tandemSchools.members` from the protopractice wizard
 * (`PPStepParticipants`, picks the second owner from the tandem school). Anything else is dropped.
 */
const SCHOOL_POPULATE = [
    'spokenLanguages',
    'spokenLanguages.localizations',
    'galleryImages',
    'tandemSchools',
    'tandemSchools.members',
    'interests',
    'vision',
    'motivation',
    'members',
    'members.profilePicture',
    'interestsMedia',
    'visionMedia',
    'motivationMedia'
];

/**
 * What an API token gets: the signup dropdown (`fetchSignupSchools`), nothing more. `id` and
 * `documentId` always come along.
 */
const SIGNUP_FIELDS = ['name'];

/** Matches nothing; `$in: []` becomes `1 = 0`. */
const NO_SCHOOL = { id: { $in: [] } };

/**
 * The filter for the schools a user may read, or undefined when nothing is to be filtered
 * (platform admins). Mirrors `userCanViewSchool` and the overview in the frontend:
 *
 * - the own school always;
 * - a tandem school if its `profileVisibility` is `school_and_tandem` or `everybody`, the tandem
 *   relation counting in either direction (it is one-directional in the data model);
 * - any other school if `everybody`.
 *
 * Pupil groups only read their own school (the dashboard shows it).
 *
 * @param {Object} viewer - loaded with `findUserForVisibility`
 * @returns {Object|undefined}
 */
function visibleSchoolsFilter(viewer) {
    if (isPlatformAdmin(viewer)) {
        return undefined;
    }

    const ownId = viewer?.school?.id;

    if (isPupilGroup(viewer)) {
        return ownId ? { id: ownId } : NO_SCHOOL;
    }
    if (!ownId) {
        return { profileVisibility: 'everybody' };
    }

    const tandemIds = (viewer.school.tandemSchools ?? []).map(({ id }) => id);
    return {
        $or: [
            { id: ownId },
            { profileVisibility: 'everybody' },
            {
                $and: [
                    { profileVisibility: 'school_and_tandem' },
                    { $or: [{ id: { $in: tandemIds } }, { tandemSchools: { id: ownId } }] }
                ]
            }
        ]
    };
}

/**
 * What a school nested in another response keeps when the viewer may not read it: enough for the
 * name and the link. The frontend's `mapSchool` throws without `profileVisibility`.
 */
const HIDDEN_SCHOOL_FIELDS = ['id', 'documentId', 'name', 'profileVisibility'];

/**
 * `visibleSchoolsFilter` for a single loaded school whose relation to the viewer is known.
 *
 * @param {Object} viewer - needs `accountType`
 * @param {Object} school - needs `profileVisibility`
 * @param {string} relation - how the school relates to the viewer's (SchoolRelation)
 * @returns {boolean}
 */
function canViewSchool(viewer, school, relation) {
    if (isPlatformAdmin(viewer) || relation === SchoolRelation.SAME) {
        return true;
    }
    if (isPupilGroup(viewer)) {
        return false;
    }
    return privacyLevelAllows(school?.profileVisibility, relation);
}

/**
 * Reduces a school populated inside another response (a user's `school`, the own school's
 * `tandemSchools`) to `HIDDEN_SCHOOL_FIELDS` unless the viewer may read it. Without this, the
 * stock user handlers return the full row of a hidden school, galleries included.
 *
 * @param {Object} school
 * @param {Object} viewer
 * @param {string} relation - one of SchoolRelation
 * @returns {Object}
 */
function reduceSchoolForViewer(school, viewer, relation) {
    if (!school || typeof school !== 'object' || canViewSchool(viewer, school, relation)) {
        return school;
    }
    return Object.fromEntries(
        HIDDEN_SCHOOL_FIELDS.filter((key) => key in school).map((key) => [key, school[key]])
    );
}

module.exports = {
    SCHOOL_POPULATE,
    SIGNUP_FIELDS,
    canViewSchool,
    reduceSchoolForViewer,
    visibleSchoolsFilter
};
