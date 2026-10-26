'use strict';

const { unexpectedFields } = require('./unexpectedFields');
const { sanitizeOutput } = require('../../utils/sanitizeOutput');

const USER_UID = 'plugin::users-permissions.user';

/**
 * Everything the frontend writes on the own profile: the profile modal (`mapEditUserForm.ts`)
 * and the welcome modal (`hasSeenWelcome`). An allowlist, so a new user field stays read-only
 * until someone adds it here -- identity fields (`email`, `username`, `role`, `accountType`,
 * `school`), `schoolEditRights` and every private attribute are simply not in it. Passwords go
 * through `POST /auth/change-password`, which demands the current one.
 */
const WRITABLE_FIELDS = [
    'firstname',
    'lastname',
    'pronouns',
    'job',
    'additionalRole',
    'interests',
    'spokenLanguages',
    'subjects',
    'allowedToContact',
    'profileVisibility',
    'hasSeenWelcome'
];

/** The components the profile screen shows, returned so the frontend sees what it saved. */
const PROFILE_POPULATE = ['job', 'additionalRole', 'interests'];

/**
 * `PUT /users/me`: the caller edits their own profile. The id comes from the session, never from
 * the request.
 *
 * A field outside the allowlist answers 400 and names the field, rather than being dropped:
 * a silent drop turns a renamed field in the frontend into lost input nobody notices.
 *
 * Written through the Document Service, which handles the component fields and validates the
 * enumerations; a validation error surfaces as 400 through Strapi's error middleware.
 */
const updateOwnProfile = async (ctx) => {
    const user = ctx.state.user;

    // API tokens carry no user whose profile this could be.
    if (!user) {
        ctx.forbidden();
        return;
    }

    const body = ctx.request.body;
    const rejected = unexpectedFields(body, WRITABLE_FIELDS);

    if (rejected === null) {
        ctx.badRequest('Expected an object of profile fields');
        return;
    }

    if (rejected.length > 0) {
        strapi.log.warn(
            `users/me: user ${user.id} sent fields that are not writable: ${rejected.join(', ')}`
        );
        ctx.badRequest(`Fields not writable: ${rejected.join(', ')}`, { fields: rejected });
        return;
    }

    // The component fields go in as sent, `id` included. Strapi's `updateOrCreateComponent` updates
    // a component by that id with a `TODO: verify the compo is associated with the entity`, which
    // looks like a way to rewrite another entity's component (`general.user-generated-content`
    // also holds post, post-it, answer, meeting and school texts). It is not: the entity
    // validator runs first and rejects a foreign id with 400 "Some of the provided components in
    // job are not related to the entity" -- verified live on 2026-09-24.
    const updated = await strapi.documents(USER_UID).update({
        documentId: user.documentId,
        data: body,
        populate: PROFILE_POPULATE
    });

    ctx.send(await sanitizeOutput(updated, USER_UID, { auth: ctx.state.auth }));
};

module.exports = { WRITABLE_FIELDS, updateOwnProfile };
