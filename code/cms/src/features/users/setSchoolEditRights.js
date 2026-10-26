'use strict';

const { unexpectedFields } = require('./unexpectedFields');
const { sanitizeOutput } = require('../../utils/sanitizeOutput');

const USER_UID = 'plugin::users-permissions.user';

/**
 * `PUT /users/:id/school-edit-rights`, body `{ schoolEditRights }` and nothing else. Who may is
 * decided by `global::can-set-school-edit-rights`; this only checks the body and writes.
 */
const setSchoolEditRights = async (ctx) => {
    const body = ctx.request.body;
    const rejected = unexpectedFields(body, ['schoolEditRights']);

    if (rejected === null || rejected.length > 0) {
        ctx.badRequest('Expected exactly { schoolEditRights }', { fields: rejected ?? [] });
        return;
    }

    const allowedRights = strapi.getModel(USER_UID).attributes.schoolEditRights.enum;

    if (!allowedRights.includes(body.schoolEditRights)) {
        ctx.badRequest(`schoolEditRights must be one of: ${allowedRights.join(', ')}`);
        return;
    }

    // The users-permissions service resolves the numeric id and writes through the Document
    // Service.
    const updated = await strapi
        .plugin('users-permissions')
        .service('user')
        .edit(ctx.params.id, { schoolEditRights: body.schoolEditRights });

    // The target is a colleague, not the caller: the full row would carry their `email`,
    // `allowedToContact` and `profileVisibility` past the contact rules in `user-visibility.js`.
    // Only what changed goes back; the frontend reads nothing but the status.
    const changed = {
        id: updated.id,
        documentId: updated.documentId,
        schoolEditRights: updated.schoolEditRights
    };

    ctx.send(await sanitizeOutput(changed, USER_UID, { auth: ctx.state.auth }));
};

module.exports = { setSchoolEditRights };
