'use strict';

/**
 * The content-API actions the authenticated role may have enabled: each one is guarded by a
 * policy, scoped in a custom controller, or serves editorial content without personal data (the
 * reasons per action are in docs/de/10-entwicklung/berechtigungen.md, "Rolle `authenticated`").
 * Default deny: the boot warns about every other action it finds enabled, including the ones
 * Strapi or an admin ticked, and those a new content type or plugin brings along. Adding to the list needs a policy or a
 * controller that scopes the read -- `createCoreRouter` adds neither.
 *
 * tests/unit/bootstrap/setupPermissions.test.js pins that the bootstrap enables exactly these.
 */
const REVIEWED_ACTIONS = [
    'api::building-block.building-block.addMeeting',
    'api::building-block.building-block.approvePost',
    'api::building-block.building-block.approvePostit',
    'api::building-block.building-block.deleteMeeting',
    'api::building-block.building-block.deletePost',
    'api::building-block.building-block.deletePostit',
    'api::building-block.building-block.postAnswer',
    'api::building-block.building-block.postComment',
    'api::building-block.building-block.postPost',
    'api::building-block.building-block.postPostit',
    'api::building-block.building-block.updateMeeting',
    'api::building-block.building-block.updatePostBoardSettings',
    'api::building-block.building-block.updatePostItSettings',
    'api::building-block.building-block.updateReflectionQuestionSettings',
    'api::building-block.building-block.upload360Video',
    'api::contact.contact.find',
    'api::contact.contact.findOne',
    'api::faq.faq.find',
    'api::faq.faq.findOne',
    'api::filemover.filemover.moveFilesToFolder',
    'api::imprint-text.imprint-text.find',
    'api::language.language.find',
    'api::language.language.findOne',
    'api::pp-template.pp-template.find',
    'api::pp-template.pp-template.findOne',
    'api::privacy-text.privacy-text.find',
    'api::protopractic.protopractic.create',
    'api::protopractic.protopractic.delete',
    'api::protopractic.protopractic.find',
    'api::protopractic.protopractic.findOne',
    'api::protopractic.protopractic.update',
    'api::pupil-group.pupil-group.createAccounts',
    'api::pupil-group.pupil-group.delete',
    'api::pupil-group.pupil-group.update',
    'api::pupil-group.pupil-group.usernamesTaken',
    'api::school.school.find',
    'api::school.school.findOne',
    'api::school.school.update',
    'api::subject.subject.find',
    'api::subject.subject.findOne',
    'api::tab.tab.find',
    'plugin::upload.content-api.destroy',
    'plugin::upload.content-api.upload',
    'plugin::users-permissions.auth.changePassword',
    'plugin::users-permissions.auth.emailConfirmation',
    'plugin::users-permissions.auth.forgotPassword',
    'plugin::users-permissions.auth.getSessions',
    'plugin::users-permissions.auth.logout',
    'plugin::users-permissions.auth.resetPassword',
    'plugin::users-permissions.auth.revokeSession',
    'plugin::users-permissions.auth.sendEmailConfirmation',
    'plugin::users-permissions.user.find',
    'plugin::users-permissions.user.findOne',
    'plugin::users-permissions.user.me',
    'plugin::users-permissions.user.setSchoolEditRights',
    'plugin::users-permissions.user.updateMe'
];

const isEnabled = (node) => node.enabled === true;

/**
 * Every action of a users-permissions role tree matching `keep`, as
 * `<permission>.<controller>.<action>`, sorted.
 */
const actionIds = (permissions, keep = () => true) =>
    Object.entries(permissions)
        .flatMap(([permission, { controllers }]) =>
            Object.entries(controllers).flatMap(([controller, actions]) =>
                Object.keys(actions)
                    .filter((action) => keep(actions[action]))
                    .map((action) => `${permission}.${controller}.${action}`)
            )
        )
        .sort();

/** The actions enabled in the given role tree that are not in REVIEWED_ACTIONS, sorted. */
const findUnreviewedEnabled = (permissions) => {
    const reviewed = new Set(REVIEWED_ACTIONS);
    return actionIds(permissions, isEnabled).filter((action) => !reviewed.has(action));
};

module.exports = { REVIEWED_ACTIONS, actionIds, findUnreviewedEnabled };
