'use strict';

const { createCoreController } = require('@strapi/strapi').factories;
const { errors } = require('@strapi/utils');

const {
    findUserForVisibility,
    isPlatformAdmin,
    isPupilGroup
} = require('../../../features/policies/user-visibility');
const { findWithScope } = require('../../../features/queries/findWithScope');
const { allowlistPopulate } = require('../../../features/queries/populateAllowlist');
const { queryReachesUserFields } = require('../../../features/queries/userFieldQueries');
const { stripUsersInResponse } = require('../../../features/users/stripUsersInResponse');
const { withoutTeachersOnlyTabs } = require('../../tab/services/readScope');
const { createProtopractice } = require('../services/createProtopractice');
const { deleteGroupAccounts } = require('../services/deleteGroupAccounts');
const {
    PROTOPRACTICE_POPULATE,
    findParticipatingDocumentIds,
    participantFilter,
    toSummary
} = require('../services/readScope');

const PROTOPRACTICE_UID = 'api::protopractic.protopractic';

/**
 * Validation errors `createProtopractice` throws before anything is written. Any other one comes
 * from a later write, after the group accounts exist, and stays a 500.
 */
const REQUEST_ERRORS = new Set(['USERNAME_TAKEN', 'No caller email']);

/**
 * Shared query hardening of both reads. Answers the request itself and returns false when it has
 * to be refused.
 *
 * - No user (API token): 403. The frontend never reads protopractices without a session.
 * - `filters`/`sort` on a user column other than the id: 400, it would be an oracle on the
 *   emails of owners and members.
 * - `populate` is reduced to what the frontend asks for, the caller's shape discarded.
 */
function prepareRead(ctx) {
    if (!ctx.state.user) {
        ctx.forbidden();
        return false;
    }
    if (queryReachesUserFields(ctx.query, PROTOPRACTICE_UID)) {
        ctx.badRequest('Filtering or sorting by user fields is not allowed');
        return false;
    }

    const { populate, ...query } = ctx.query;
    const allowed = allowlistPopulate(populate, PROTOPRACTICE_POPULATE);
    ctx.query = allowed ? { ...query, populate: allowed } : query;
    return true;
}

/**
 * Read rules (mirror of `userCanViewPP` in the frontend):
 *
 * - Participants (owners and members) and platform admins read a protopractice in full.
 * - Other teachers get the protopractices on the school and profile pages as a summary without
 *   people and tabs (`toSummary`); the detail page stays closed to them.
 * - Group accounts get their own protopractices only, without teachers-only tabs.
 *
 * User rows anywhere in the response are reduced to what the caller may see.
 *
 * `update` ignores the query string: the stock handler would populate whatever it names, past the
 * allowlist and the user reduction (`base.schools.members` with every email). The frontend sends
 * none.
 */
module.exports = createCoreController(PROTOPRACTICE_UID, () => ({
    async find(ctx) {
        if (!prepareRead(ctx)) {
            return undefined;
        }
        const { user } = ctx.state;

        const { data, meta } = await findWithScope(
            this,
            ctx,
            PROTOPRACTICE_UID,
            isPupilGroup(user) ? participantFilter(user.id) : undefined
        );

        let rows = data;
        if (!isPlatformAdmin(user) && !isPupilGroup(user)) {
            const participating = await findParticipatingDocumentIds(
                data.map(({ documentId }) => documentId),
                user.id
            );
            rows = data.map((row) => (participating.has(row.documentId) ? row : toSummary(row)));
        }
        if (isPupilGroup(user)) {
            rows = await withoutTeachersOnlyTabs(rows);
        }

        const viewer = await findUserForVisibility(user.id);
        return { data: await stripUsersInResponse(rows, PROTOPRACTICE_UID, viewer), meta };
    },

    async findOne(ctx) {
        if (!prepareRead(ctx)) {
            return undefined;
        }
        const { user } = ctx.state;

        // 404 rather than 403: the answer must not confirm that the protopractice exists.
        if (!isPlatformAdmin(user)) {
            const participating = await findParticipatingDocumentIds([ctx.params.id], user.id);
            if (!participating.has(ctx.params.id)) {
                return ctx.notFound();
            }
        }

        const { data, meta } = await super.findOne(ctx);
        if (!data) {
            return ctx.notFound();
        }
        const [row] = isPupilGroup(user) ? await withoutTeachersOnlyTabs([data]) : [data];

        const viewer = await findUserForVisibility(user.id);
        return { data: await stripUsersInResponse(row, PROTOPRACTICE_UID, viewer), meta };
    },

    async create(ctx) {
        const { base, groupAccounts, template } = ctx.request.body ?? {};

        if (!base || typeof base.title !== 'string' || base.title.trim() === '') {
            ctx.badRequest('base.title is required');
            return;
        }
        if (!Array.isArray(groupAccounts)) {
            ctx.badRequest('groupAccounts must be an array');
            return;
        }
        if (typeof template !== 'string' || template.trim() === '') {
            ctx.badRequest('template (documentId) is required');
            return;
        }

        await createProtopractice(ctx.request.body, ctx.state.user)
            .then((createdPP) => ctx.send(createdPP))
            .catch((error) => {
                // A taken group-account name (or a caller without email) is the caller's to fix:
                // 400 with the details.
                if (error instanceof errors.ValidationError && REQUEST_ERRORS.has(error.message)) {
                    ctx.badRequest(error.message, error.details);
                    return;
                }
                ctx.throw(500, error);
            });
    },
    update(ctx) {
        ctx.query = {};
        return super.update(ctx);
    },

    async delete(ctx) {
        await deleteGroupAccounts(ctx);
        // @ts-ignore
        const response = await super.delete(ctx);
        return response;
    }
}));
