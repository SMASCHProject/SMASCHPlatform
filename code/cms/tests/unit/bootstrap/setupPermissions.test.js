const { bootstrapPermissions } = require('../../../src/bootstrap/setupPermissions');
const {
    REVIEWED_ACTIONS,
    actionIds
} = require('../../../src/features/permissions/reviewedActions');

/**
 * Builds a permissions tree shaped like the one users-permissions hands out, with every
 * action disabled, so the tests can assert what bootstrapPermissions actually enables.
 */
const buildPermissions = () => ({
    'api::school': {
        controllers: { school: { find: {}, findOne: {}, create: {}, update: {}, delete: {} } }
    },
    'api::tab': {
        controllers: { tab: { find: {}, findOne: {}, create: {}, update: {}, delete: {} } }
    },
    'api::pp-template': {
        controllers: {
            'pp-template': {
                find: {},
                findOne: {},
                create: {},
                update: {},
                delete: {},
                newLocale: {}
            }
        }
    },
    'api::protopractic': {
        controllers: {
            protopractic: { find: {}, findOne: {}, create: {}, update: {}, delete: {} }
        }
    },
    'api::pupil-group': {
        controllers: {
            'pupil-group': {
                createAccounts: {},
                update: {},
                delete: {},
                usernamesTaken: {},
                find: {}
            }
        }
    },
    'api::filemover': { controllers: { filemover: { moveFilesToFolder: {} } } },
    // Editorial lookups, read-only.
    'api::language': { controllers: { language: { find: {}, findOne: {}, delete: {} } } },
    'api::subject': { controllers: { subject: { find: {}, findOne: {}, delete: {} } } },
    'api::faq': { controllers: { faq: { find: {}, findOne: {}, delete: {} } } },
    'api::contact': { controllers: { contact: { find: {}, findOne: {}, delete: {} } } },
    // Static pages: the UID follows the singularName, so these are "-text" suffixed.
    'api::imprint-text': { controllers: { 'imprint-text': { find: {}, update: {} } } },
    'api::privacy-text': { controllers: { 'privacy-text': { find: {}, update: {} } } },
    // Stands in for any content-type the loop does not list - it must stay untouched.
    'api::unlisted': { controllers: { unlisted: { find: {}, findOne: {} } } },
    'api::building-block': {
        controllers: {
            'building-block': {
                postAnswer: {},
                addMeeting: {},
                updateMeeting: {},
                deleteMeeting: {},
                postPostit: {},
                deletePostit: {},
                approvePostit: {},
                postPost: {},
                approvePost: {},
                deletePost: {},
                postComment: {},
                upload360Video: {},
                updatePostItSettings: {},
                updateReflectionQuestionSettings: {},
                updatePostBoardSettings: {}
            }
        }
    },
    'plugin::upload': {
        controllers: { 'content-api': { upload: {}, destroy: {}, find: {} } }
    },
    'plugin::users-permissions': {
        controllers: {
            auth: {
                changePassword: {},
                emailConfirmation: {},
                forgotPassword: {},
                resetPassword: {},
                sendEmailConfirmation: {},
                getSessions: {},
                revokeSession: {},
                logout: {}
            },
            // `updateMe` and `setSchoolEditRights` are registered by
            // src/extensions/users-permissions/strapi-server.js, so they are part of the tree
            // the plugin hands out.
            user: {
                find: {},
                count: {},
                findOne: {},
                create: {},
                update: {},
                me: {},
                destroy: {},
                updateMe: {},
                setSchoolEditRights: {}
            },
            role: { find: {}, findOne: {}, createRole: {}, updateRole: {}, deleteRole: {} }
        }
    }
});

/**
 * @param {Object} [permissions] A tree to run against, for the cases that need a trimmed one.
 */
const runBootstrap = async (permissions = buildPermissions()) => {
    const role = { id: 1, type: 'authenticated', permissions };
    const updateRole = jest.fn();
    const warn = jest.fn();

    global.strapi = {
        service: jest.fn().mockReturnValue({
            find: jest.fn().mockResolvedValue([role]),
            findOne: jest.fn().mockResolvedValue(role),
            updateRole
        }),
        log: { warn }
    };

    await bootstrapPermissions({ strapi: global.strapi });
    return { permissions, updateRole, warn };
};

const enabled = (node) => node.enabled === true;

const enabledActions = (permissions) => actionIds(permissions, enabled);

describe('bootstrapPermissions', () => {
    afterEach(() => {
        delete global.strapi;
    });

    // Default deny: nothing beyond the reviewed set, whatever the fixture offers.
    it('enables exactly the reviewed actions', async () => {
        const { permissions } = await runBootstrap();

        expect(enabledActions(permissions)).toEqual(REVIEWED_ACTIONS);
    });

    it('does not warn when only reviewed actions are enabled', async () => {
        const { warn } = await runBootstrap();

        expect(warn).not.toHaveBeenCalled();
    });

    // The boot only enables, so a box ticked by hand in the admin panel survives it. It stays
    // ticked; the warning is what makes it visible.
    it('warns once, naming every enabled action outside the reviewed set', async () => {
        const permissions = buildPermissions();
        const { controllers } = permissions['plugin::users-permissions'];
        controllers.role.updateRole.enabled = true;
        permissions['api::tab'].controllers.tab.findOne.enabled = true;

        const { warn } = await runBootstrap(permissions);

        expect(warn).toHaveBeenCalledTimes(1);
        const [message] = warn.mock.calls[0];
        expect(message).toContain('UNREVIEWED PERMISSIONS ENABLED');
        expect(message).toContain('plugin::users-permissions.role.updateRole');
        expect(message).toContain('api::tab.tab.findOne');
        expect(message).not.toContain('api::school.school.delete');
        // reviewed, and enabled by the boot itself
        expect(message).not.toMatch(/- api::tab\.tab\.find$/m);
        expect(enabled(controllers.role.updateRole)).toBe(true);
    });

    // Default deny: an action nobody listed anywhere -- a new content type, a plugin update --
    // is caught as well, not just the known dangerous ones.
    it('warns about enabled actions of content types it does not know', async () => {
        const permissions = buildPermissions();
        permissions['api::unlisted'].controllers.unlisted.find.enabled = true;

        const { warn } = await runBootstrap(permissions);

        expect(warn.mock.calls[0][0]).toContain('api::unlisted.unlisted.find');
    });

    // Strapi only populates, filters or sorts by a relation to users when the role holds
    // `user.find`; without it every validated read naming owners, members or authors answers 400.
    // The route is closed by the wrapper (tests/unit/extensions/users-permissions.test.js), not by
    // the permission.
    it('enables user.find as the scope for user relations', async () => {
        const { permissions } = await runBootstrap();
        const { user } = permissions['plugin::users-permissions'].controllers;

        expect(enabled(user.find)).toBe(true);
    });

    it('persists the role afterwards', async () => {
        const { updateRole } = await runBootstrap();

        expect(updateRole).toHaveBeenCalledTimes(1);
    });

    it('enables the school actions the frontend relies on', async () => {
        const { permissions } = await runBootstrap();
        const school = permissions['api::school'].controllers.school;

        expect(enabled(school.find)).toBe(true);
        expect(enabled(school.findOne)).toBe(true);
        expect(enabled(school.update)).toBe(true);
        // not granted on purpose
        expect(enabled(school.delete)).toBe(false);
    });

    // Uploads run through plugin::upload. Without these the file upload returns 403 on a
    // fresh database until someone flips them by hand in the admin panel.
    it('enables the upload actions', async () => {
        const { permissions } = await runBootstrap();
        const upload = permissions['plugin::upload'].controllers['content-api'];

        expect(enabled(upload.upload)).toBe(true);
        expect(enabled(upload.destroy)).toBe(true);
    });

    // Every user interaction inside a protopractice runs through these custom routes.
    it('enables all building block actions', async () => {
        const { permissions } = await runBootstrap();
        const bb = permissions['api::building-block'].controllers['building-block'];
        const disabled = Object.keys(bb).filter((action) => !enabled(bb[action]));

        expect(disabled).toEqual([]);
    });

    it('grants tabs and templates read-only', async () => {
        const { permissions } = await runBootstrap();
        const tab = permissions['api::tab'].controllers.tab;
        const template = permissions['api::pp-template'].controllers['pp-template'];

        expect(enabled(tab.find)).toBe(true);
        // the frontend never reads a single tab
        expect(enabled(tab.findOne)).toBe(false);
        expect(enabled(tab.update)).toBe(false);
        expect(enabled(template.find)).toBe(true);
        expect(enabled(template.delete)).toBe(false);
    });

    it('grants the protopractice and group account actions the frontend uses', async () => {
        const { permissions } = await runBootstrap();
        const pp = permissions['api::protopractic'].controllers.protopractic;
        const group = permissions['api::pupil-group'].controllers['pupil-group'];

        for (const action of ['find', 'findOne', 'create', 'update', 'delete']) {
            expect(enabled(pp[action])).toBe(true);
        }
        expect(enabled(group.createAccounts)).toBe(true);
        expect(enabled(group.update)).toBe(true);
        expect(enabled(group.delete)).toBe(true);
        expect(enabled(group.usernamesTaken)).toBe(true);
        // not used by the frontend
        expect(enabled(group.find)).toBe(false);
    });

    // Least privilege: whatever the loop does not name explicitly must stay closed.
    it('leaves unlisted content types disabled', async () => {
        const { permissions } = await runBootstrap();
        const unlisted = permissions['api::unlisted'].controllers.unlisted;

        expect(enabled(unlisted.find)).toBe(false);
        expect(enabled(unlisted.findOne)).toBe(false);
    });

    // Matching on 'api::imprint'/'api::privacy' silently missed: the UID follows the
    // singularName, which carries the '-text' suffix. Both stayed 403 on a fresh DB.
    it('enables the static pages the frontend fetches', async () => {
        const { permissions } = await runBootstrap();
        const imprint = permissions['api::imprint-text'].controllers['imprint-text'];
        const privacy = permissions['api::privacy-text'].controllers['privacy-text'];

        expect(enabled(imprint.find)).toBe(true);
        expect(enabled(privacy.find)).toBe(true);
        // read-only, nothing else
        expect(enabled(imprint.update)).toBe(false);
        expect(enabled(privacy.update)).toBe(false);
    });

    // Password change, e-mail confirmation and /users/me all live here.
    it('enables the users-permissions actions', async () => {
        const { permissions } = await runBootstrap();
        const { auth, user, role } = permissions['plugin::users-permissions'].controllers;

        expect(enabled(auth.changePassword)).toBe(true);
        expect(enabled(auth.resetPassword)).toBe(true);
        expect(enabled(user.me)).toBe(true);
        expect(enabled(user.updateMe)).toBe(true);
        expect(enabled(user.setSchoolEditRights)).toBe(true);
        // not granted on purpose: stock `update` writes any field of any user
        expect(enabled(user.update)).toBe(false);
        expect(enabled(user.destroy)).toBe(false);
        // `updateRole` rewrites a role's whole permission set from the body: privilege
        // escalation for every logged-in user.
        expect(enabled(role.updateRole)).toBe(false);
        expect(enabled(role.find)).toBe(false);
        expect(enabled(role.findOne)).toBe(false);
    });
});
