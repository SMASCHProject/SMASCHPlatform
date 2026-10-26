'use strict';

const USER_UID = 'plugin::users-permissions.user';

/* Relations that decide who sees and who edits this school, blocked for everybody.
 *
 * `members` is the inverse side of `user.school`, so writing it here moves the foreign key on the
 * user rows: a caller could pull strangers into their school or drop existing members — and
 * membership is what this policy authorises against.
 *
 * `tandemSchools` is not just decoration either. A school with `profileVisibility`
 * `school_and_tandem` is listed for its tandem schools (`smasch-fe`,
 * `app/[locale]/(smasch)/schools/page.tsx`), so adding yourself as somebody's tandem grants read
 * access to profiles that were meant to stay inside the tandem.
 *
 * Neither is sent by the frontend: the edit modal writes `mapEditSchoolForm` (pupil counts,
 * website, languages, visibility and the three text components), member rights are set through
 * `PUT /users/:id/school-edit-rights`, and tandems are not editable at all.
 */
const LOCKED_FIELDS = ['members', 'tandemSchools'];

/* Guards `PUT /api/schools/:id`.
 *
 * The route is a plain `createCoreRouter`, which carries no policy, while
 * `setupPermissions.js` enables `update` for the authenticated role — so every logged-in user
 * could rewrite every school.
 *
 * Mirrors the frontend, where the edit button needs `isOwnSchool && hasEditRights(user)`
 * (`SchoolDetailScreen.tsx`): the caller's own school, and `admin` or `editor` — an
 * admin-only rule would lock out editors, who are meant to maintain the profile.
 */
module.exports = async (ctx, config, { strapi }) => {
    const user = ctx.state.user;
    // Core routes address documents, so this is a documentId, not the numeric id.
    const targetDocumentId = ctx.params.id;

    if (!user || !targetDocumentId) {
        return false;
    }

    // Content API writes arrive as `{ data: … }`.
    const lockedFields = Object.keys(ctx.request.body?.data ?? {}).filter((field) =>
        LOCKED_FIELDS.includes(field)
    );

    if (lockedFields.length > 0) {
        strapi.log.warn(
            `can-edit-school: user ${user.id} tried to write ${lockedFields.join(', ')} on school ${targetDocumentId}`
        );
        return false;
    }

    if (user.schoolEditRights !== 'admin' && user.schoolEditRights !== 'editor') {
        strapi.log.warn(
            `can-edit-school: user ${user.id} has no edit rights and tried to edit school ${targetDocumentId}`
        );
        return false;
    }

    // `ctx.state.user` carries the scalar fields only, so the school relation needs a lookup.
    const issuer = await strapi.db.query(USER_UID).findOne({
        where: { id: user.id },
        populate: ['school']
    });

    if (!issuer?.school) {
        strapi.log.warn(`can-edit-school: user ${user.id} has no school`);
        return false;
    }

    if (issuer.school.documentId !== targetDocumentId) {
        strapi.log.warn(
            `can-edit-school: user ${user.id} tried to edit school ${targetDocumentId}, but belongs to ${issuer.school.documentId}`
        );
        return false;
    }

    return true;
};
