const controller = require('../../../../src/api/pupil-group/controllers/pupil-group');

const USER_MODEL = { uid: 'plugin::users-permissions.user' };
const AUTH = { strategy: { name: 'users-permissions' }, credentials: { id: 2 } };

/** `edit` answers with the full row, as the users-permissions service does. */
const mockStrapi = ({ existingUsernames = [] } = {}) => {
    const edit = jest.fn((id, data) =>
        Promise.resolve({
            id: Number(id),
            username: 'Klasse 2',
            email: 'caller@example.org',
            password: '$2a$10$hash',
            resetPasswordToken: 'reset-token',
            confirmationToken: null,
            ...data
        })
    );
    const output = jest.fn(({ password, resetPasswordToken, confirmationToken, ...rest }) =>
        Promise.resolve(rest)
    );

    const findMany = jest
        .fn()
        .mockResolvedValue(existingUsernames.map((username) => ({ username })));

    global.strapi = {
        db: { query: jest.fn().mockReturnValue({ findMany }) },
        plugin: jest.fn().mockReturnValue({ service: jest.fn().mockReturnValue({ edit }) }),
        contentAPI: { sanitize: { output } },
        getModel: jest.fn().mockReturnValue(USER_MODEL),
        log: { error: jest.fn() }
    };

    return { edit, output, findMany };
};

const ctxFor = (body, id = '42') => ({
    params: { id },
    request: { body },
    state: { auth: AUTH },
    send: jest.fn(),
    badRequest: jest.fn(),
    notFound: jest.fn(),
    throw: jest.fn()
});

describe('pupil-group update', () => {
    afterEach(() => {
        delete global.strapi;
        jest.clearAllMocks();
    });

    // The CMS is reachable from the browser; the frontend mapper is not a boundary.
    it('sends the sanitized row, never the password hash or reset token', async () => {
        const { output } = mockStrapi();
        const ctx = ctxFor({ username: 'Klasse 2b' });

        await controller.update(ctx);

        expect(strapi.getModel).toHaveBeenCalledWith('plugin::users-permissions.user');
        expect(output).toHaveBeenCalledWith(expect.any(Object), USER_MODEL, { auth: AUTH });

        const sent = ctx.send.mock.calls[0][0];
        expect(sent).toEqual({ id: 42, username: 'Klasse 2b', email: 'caller@example.org' });
    });

    it('passes only the fields present in the request to edit', async () => {
        const { edit } = mockStrapi();

        await controller.update(ctxFor({ password: 'new-secret' }));

        expect(edit).toHaveBeenCalledWith('42', { password: 'new-secret' });
    });

    it('rejects a rename to a taken name and leaves the account alone', async () => {
        const { edit, findMany } = mockStrapi({ existingUsernames: ['Klasse 3'] });
        const ctx = ctxFor({ username: 'Klasse 3' });

        await controller.update(ctx);

        expect(ctx.badRequest).toHaveBeenCalledWith('USERNAME_TAKEN', { usernames: ['Klasse 3'] });
        expect(edit).not.toHaveBeenCalled();
        // The account itself does not block its own name.
        expect(findMany.mock.calls[0][0].where).toEqual({
            username: { $in: ['Klasse 3'] },
            id: { $ne: '42' }
        });
    });

    it('skips the name check for a password-only change', async () => {
        const { edit, findMany } = mockStrapi();

        await controller.update(ctxFor({ password: 'new-secret' }));

        expect(findMany).not.toHaveBeenCalled();
        expect(edit).toHaveBeenCalled();
    });

    it('rejects a request without username and password', async () => {
        const { edit } = mockStrapi();
        const ctx = ctxFor({});

        await controller.update(ctx);

        expect(ctx.badRequest).toHaveBeenCalled();
        expect(edit).not.toHaveBeenCalled();
    });
});
