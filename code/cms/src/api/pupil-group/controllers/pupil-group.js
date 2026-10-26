const { sanitizeOutput } = require('../../../utils/sanitizeOutput');
const { findTakenUsernames } = require('../services/findTakenUsernames');

const USER_UID = 'plugin::users-permissions.user';

/** Upper bound for one availability check; a protopractice has a handful of group accounts. */
const MAX_USERNAMES_PER_CHECK = 50;

/**
 * Answers 400 `USERNAME_TAKEN` with the colliding names when any of them is in use.
 *
 * @returns {Promise<boolean>} true when the request was rejected
 */
async function rejectTakenUsernames(ctx, usernames, options) {
    const taken = await findTakenUsernames(usernames, options);
    if (taken.length === 0) {
        return false;
    }
    ctx.badRequest('USERNAME_TAKEN', { usernames: taken });
    return true;
}

module.exports = {
    async update(ctx) {
        const { id } = ctx.params;
        const { username, password } = ctx.request.body;

        if (!password && !username) {
            ctx.badRequest('No data provided');
            return;
        }

        if (!id) {
            ctx.badRequest('No user id provided');
            return;
        }

        if (username && (await rejectTakenUsernames(ctx, [username], { excludeUserId: id }))) {
            return;
        }

        try {
            // Update through the users-permissions service, for the same reason as `add` below:
            // it goes via the Document Service, which hashes `password` attributes. Neither the
            // query engine nor a raw write would hash, leaving the account unable to log in.
            // Only the fields that were actually sent — passing `username: undefined` alongside a
            // password change has no business reaching the update.
            const data = {
                ...(username ? { username } : {}),
                ...(password ? { password } : {})
            };
            const updatedUser = await strapi
                .plugin('users-permissions')
                .service('user')
                .edit(id, data);

            if (!updatedUser) {
                ctx.notFound('User not found');
                return;
            }

            // `edit` returns the full row, including `password` and `resetPasswordToken`.
            ctx.send(await sanitizeOutput(updatedUser, USER_UID, { auth: ctx.state.auth }));
        } catch (error) {
            ctx.throw(500, error.message);
        }
    },
    async createAccounts(ctx) {
        const { groupAccounts, protopracticeId } = ctx.request.body;

        if (!groupAccounts) {
            ctx.badRequest('No data provided');
            return;
        }

        // The account's email is the address its password recovery goes to, so it is taken from
        // the caller instead of the body — a body value would let an owner point a group
        // account at an address of their choosing. The frontend no longer sends `teacherEmail`;
        // an older client's value is ignored. The protopractice create path derives its emails
        // the same way (`resolveRecoveryEmails` in `createProtopractice.js`).
        // The school stays a body value: the same modal manages the group accounts of both
        // schools of the protopractice, so it cannot be derived from the caller. It is checked
        // against `base.schools` in `can-create-group-accounts`.
        const teacherEmail = ctx.state.user?.email;

        if (!teacherEmail) {
            ctx.badRequest('No caller email');
            return;
        }

        // Before anything is created: the accounts are added one by one below, and a collision
        // in the middle would leave the earlier ones created but never attached.
        if (
            await rejectTakenUsernames(
                ctx,
                groupAccounts.map(({ groupname }) => groupname)
            )
        ) {
            return;
        }

        try {
            const authenticatedUserRole = await strapi
                .query('plugin::users-permissions.role')
                .findOne({ where: { type: 'authenticated' } });

            // Create through the users-permissions service: it goes via the Document
            // Service, which hashes `password` attributes. The query engine writes the
            // value verbatim, which leaves the account unable to ever log in.
            const createdPupilAccounts = await Promise.all(
                groupAccounts.map((groupAccount) =>
                    strapi.plugin('users-permissions').service('user').add({
                        username: groupAccount.groupname,
                        email: teacherEmail,
                        password: groupAccount.password,
                        school: groupAccount.school,
                        schoolEditRights: 'member',
                        hasSeenWelcome: false,
                        confirmed: true,
                        provider: 'local',
                        role: authenticatedUserRole.id,
                        accountType: 'pupils_group'
                    })
                )
            );

            if (!createdPupilAccounts) {
                ctx.notFound('Creating pupil accounts failed.');
                return;
            }

            const protopractice = await strapi.documents('api::protopractic.protopractic').findOne({
                documentId: protopracticeId,
                populate: ['base', 'base.members', 'base.owners', 'base.schools']
            });

            const updatedPP = await strapi.documents('api::protopractic.protopractic').update({
                documentId: protopracticeId,
                data: {
                    // @ts-ignore
                    base: {
                        ...protopractice.base,
                        schools: [...protopractice.base.schools.map(({ id }) => id)],
                        owners: [...protopractice.base.owners.map(({ id }) => id)],
                        members: {
                            set: [
                                ...protopractice.base.members.map(({ id }) => id),
                                ...createdPupilAccounts.map(({ id }) => id)
                            ]
                        }
                    }
                }
            });

            ctx.send(updatedPP);
        } catch (error) {
            strapi.log.error(`pupil-group: ${error?.message}`);
            ctx.throw(500, error.message);
        }
    },
    /**
     * Which of the given names cannot be used for a new group account. Lets the create and edit
     * dialogs validate while the teacher types; the create paths check again on submit.
     */
    async usernamesTaken(ctx) {
        const { usernames } = ctx.request.body ?? {};

        if (
            !Array.isArray(usernames) ||
            usernames.length > MAX_USERNAMES_PER_CHECK ||
            !usernames.every((name) => typeof name === 'string')
        ) {
            ctx.badRequest(`Expected up to ${MAX_USERNAMES_PER_CHECK} usernames`);
            return;
        }

        ctx.send({ taken: await findTakenUsernames(usernames) });
    },
    async delete(ctx) {
        const { id } = ctx.params;

        if (!id) {
            ctx.badRequest('No group account ids provided');
            return;
        }

        try {
            await strapi.query('plugin::users-permissions.user').delete({
                where: { id }
            });

            ctx.send({ success: true });
        } catch (error) {
            strapi.log.error(`pupil-group: ${error?.message}`);
            ctx.throw(500, error.message);
        }
    }
};
