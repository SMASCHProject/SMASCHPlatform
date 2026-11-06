const { findUnreviewedEnabled } = require('../features/permissions/reviewedActions');

/**
 * The boot only ever enables, so an action ticked by hand in the admin panel survives every
 * restart. Nothing is switched off here either; the warning makes every enabled action outside
 * the reviewed set visible in the boot log until someone unticks it.
 */
const warnAboutUnreviewedPermissions = (strapi, permissions) => {
    const unreviewed = findUnreviewedEnabled(permissions);
    if (unreviewed.length === 0) {
        return;
    }

    const rule = '='.repeat(80);
    strapi.log.warn(
        [
            '',
            rule,
            'UNREVIEWED PERMISSIONS ENABLED ON THE AUTHENTICATED ROLE',
            'Every logged-in account can call these actions, none of them is reviewed:',
            ...unreviewed.map((action) => `  - ${action}`),
            'Untick them in the admin panel (Settings > Users & Permissions plugin > Roles >',
            'Authenticated), or guard them and add them to REVIEWED_ACTIONS',
            '(src/features/permissions/reviewedActions.js,',
            'reasons in docs/de/10-entwicklung/berechtigungen.md).',
            rule
        ].join('\n')
    );
};

module.exports = {
    async bootstrapPermissions({ strapi }) {
        const roles = await strapi.service('plugin::users-permissions.role').find();

        const authenticated = await strapi
            .service('plugin::users-permissions.role')
            .findOne(roles.filter((role) => role.type === 'authenticated')[0].id);

        // Iterate over the api content-types and the plugins handled below. The previous
        // filter only let "api*" through, so the plugin::upload and
        // plugin::users-permissions branches were never reached and those permissions
        // silently stayed disabled -- no file uploads, no password change on a fresh DB.
        Object.keys(authenticated.permissions)
            .filter(
                (permission) => permission.startsWith('api::') || permission.startsWith('plugin::')
            )
            .forEach((permission) => {
                const { controllers } = authenticated.permissions[permission];
                const controller = Object.keys(controllers)[0];

                if (permission === 'api::filemover') {
                    controllers[controller].moveFilesToFolder.enabled = true;
                }

                if (permission === 'api::school') {
                    controllers[controller].find.enabled = true;
                    controllers[controller].findOne.enabled = true;
                    controllers[controller].update.enabled = true;
                }

                // The building block endpoints below carry all user interactions inside a
                // protopractice. Without them a fresh database answers every post, post-it,
                // meeting and reflection-question action with 403.
                if (permission === 'api::building-block') {
                    const bb = controllers[controller];
                    [
                        'postAnswer',
                        'addMeeting',
                        'updateMeeting',
                        'deleteMeeting',
                        'postPostit',
                        'deletePostit',
                        'approvePostit',
                        'postPost',
                        'approvePost',
                        'deletePost',
                        'postComment',
                        'upload360Video',
                        'updatePostItSettings',
                        'updateReflectionQuestionSettings',
                        'updatePostBoardSettings'
                    ].forEach((action) => {
                        if (bb[action]) {
                            bb[action].enabled = true;
                        }
                    });
                }

                // Read-only: the frontend only fetches tabs and templates.
                if (permission === 'api::pp-template') {
                    controllers[controller].find.enabled = true;
                    controllers[controller].findOne.enabled = true;
                }

                // `find` only: the frontend lists tabs and never reads a single one. The read
                // scope lives in the `find` controller; `findOne` answers 403 there as well.
                if (permission === 'api::tab') {
                    controllers[controller].find.enabled = true;
                }

                if (permission === 'api::protopractic') {
                    controllers[controller].find.enabled = true;
                    controllers[controller].findOne.enabled = true;
                    controllers[controller].create.enabled = true;
                    controllers[controller].update.enabled = true;
                    controllers[controller].delete.enabled = true;
                }

                // Group accounts: create, rename and delete pupil logins, and check whether
                // names are still free while the teacher types them.
                if (permission === 'api::pupil-group') {
                    ['createAccounts', 'update', 'delete', 'usernamesTaken'].forEach((action) => {
                        if (controllers[controller][action]) {
                            controllers[controller][action].enabled = true;
                        }
                    });
                }

                // Anything not listed here stays disabled on purpose: the loop only enables
                // what the frontend actually calls.

                if (permission === 'api::language') {
                    controllers[controller].find.enabled = true;
                    controllers[controller].findOne.enabled = true;
                }

                if (permission === 'api::subject') {
                    controllers[controller].find.enabled = true;
                    controllers[controller].findOne.enabled = true;
                }
                if (permission === 'api::faq') {
                    controllers[controller].find.enabled = true;
                    controllers[controller].findOne.enabled = true;
                }

                if (permission === 'api::contact') {
                    controllers[controller].find.enabled = true;
                    controllers[controller].findOne.enabled = true;
                }

                // The UID follows the singularName, which is "imprint-text"/"privacy-text" here.
                // Matching on "api::imprint"/"api::privacy" never hit, so both stayed disabled
                // on a fresh DB although the frontend fetches them.
                if (permission === 'api::imprint-text') {
                    controllers[controller].find.enabled = true;
                }
                if (permission === 'api::privacy-text') {
                    controllers[controller].find.enabled = true;
                }
                if (permission === 'plugin::upload') {
                    controllers[controller].upload.enabled = true;
                    controllers[controller].destroy.enabled = true;
                }

                if (permission === 'plugin::users-permissions') {
                    controllers.auth.changePassword.enabled = true;
                    controllers.auth.emailConfirmation.enabled = true;
                    controllers.auth.forgotPassword.enabled = true;
                    controllers.auth.resetPassword.enabled = true;
                    controllers.auth.sendEmailConfirmation.enabled = true;

                    // The session endpoints of refresh-token mode, enabled by Strapi's own
                    // defaults as well. In the legacy JWT mode this CMS runs (no `jwtManagement`
                    // in config/plugins.js) they answer 404 before doing anything; in refresh
                    // mode they only reach the caller's own sessions.
                    controllers.auth.getSessions.enabled = true;
                    controllers.auth.logout.enabled = true;
                    controllers.auth.revokeSession.enabled = true;

                    // `find` is the scope Strapi checks before it populates, filters or sorts
                    // by any relation to users (`throw-restricted-relations`). Without it, every
                    // read that validates its query answers 400 as soon as it names owners,
                    // members, school members or authors -- the frontend's protopractice, school
                    // and tab reads all do. Only responses that skip validation and go through
                    // `sanitizeOutput` alone (the building-block writes) lose those relations
                    // silently. The route itself stays closed: the wrapper in
                    // extensions/users-permissions/strapi-server.js answers 403.
                    controllers.user.find.enabled = true;
                    controllers.user.findOne.enabled = true;
                    controllers.user.me.enabled = true;

                    // The two user writes, registered from
                    // src/extensions/users-permissions/strapi-server.js: the own profile
                    // (`PUT /users/me`) and a school admin changing a colleague's rights
                    // (`PUT /users/:id/school-edit-rights`, guarded by
                    // `global::can-set-school-edit-rights`). Stock `user.update` stays off.
                    controllers.user.updateMe.enabled = true;
                    controllers.user.setSchoolEditRights.enabled = true;

                    // `role.*` stays off. `updateRole` rewrites the permission set of any
                    // users-permissions role from the request body, so it has to stay disabled.
                }
            });

        await strapi
            .service('plugin::users-permissions.role')
            .updateRole(authenticated.id, authenticated);

        warnAboutUnreviewedPermissions(strapi, authenticated.permissions);
    }
};
