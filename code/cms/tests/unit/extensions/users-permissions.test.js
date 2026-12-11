const extendUsersPermissions = require('../../../src/extensions/users-permissions/strapi-server');
const { WRITABLE_FIELDS } = require('../../../src/features/users/updateOwnProfile');

// The real sanitizer runs in tests/unit/utils/sanitizeOutput.test.js; here it only has to be
// visibly applied.
jest.mock('../../../src/utils/sanitizeOutput', () => ({
    sanitizeOutput: jest.fn((entry) => Promise.resolve({ ...entry, sanitized: true }))
}));

/*
The extension wraps the stock users-permissions user reads. These tests run the wrapped
controllers the way Strapi calls them, with the stock handlers and the visibility lookup mocked.
*/

const school = (id, tandemIds = []) => ({
    id,
    documentId: `school-${id}`,
    tandemSchools: tandemIds.map((tandemId) => ({ id: tandemId }))
});

/** Rows as `findUserForVisibility` loads them, keyed by id. */
const USERS = {
    1: {
        id: 1,
        accountType: 'teacher',
        profileVisibility: 'school',
        allowedToContact: 'school',
        school: school(10, [20])
    },
    2: {
        id: 2,
        accountType: 'teacher',
        profileVisibility: 'school_and_tandem',
        allowedToContact: 'school',
        school: school(20)
    },
    3: {
        id: 3,
        accountType: 'teacher',
        profileVisibility: 'school',
        allowedToContact: 'everybody',
        school: school(30)
    },
    5: {
        id: 5,
        accountType: 'pupils_group',
        profileVisibility: 'everybody',
        allowedToContact: 'nobody',
        school: school(10)
    },
    // Unrelated school (no tandem link to user 1's school 10), hidden by its own visibility.
    6: {
        id: 6,
        accountType: 'teacher',
        profileVisibility: 'everybody',
        allowedToContact: 'nobody',
        school: {
            id: 40,
            documentId: 'school-40',
            name: 'Target School',
            profileVisibility: 'school',
            galleryImages: [{ id: 99 }]
        }
    },
    // Unrelated school, but visible to everybody.
    7: {
        id: 7,
        accountType: 'teacher',
        profileVisibility: 'everybody',
        allowedToContact: 'nobody',
        school: {
            id: 41,
            documentId: 'school-41',
            name: 'Open School',
            profileVisibility: 'everybody',
            galleryImages: [{ id: 100 }]
        }
    },
    // Same school as user 1 (id 10), hidden by its own visibility -- SAME still wins.
    8: {
        id: 8,
        accountType: 'teacher',
        profileVisibility: 'everybody',
        allowedToContact: 'nobody',
        school: {
            id: 10,
            documentId: 'school-10',
            name: 'Own School',
            profileVisibility: 'school',
            galleryImages: [{ id: 101 }]
        }
    }
};

/** What the stock handler would send for a user: the sanitized row, email still in. */
const sanitizedRow = (id) => ({
    ...USERS[id],
    documentId: `user-${id}`,
    username: `user${id}`,
    email: `user${id}@example.org`,
    confirmed: true,
    blocked: false,
    provider: 'local',
    hasSeenWelcome: true,
    schoolEditRights: 'member'
});

const mockStrapi = () => {
    const findOne = jest.fn(({ where }) => Promise.resolve(USERS[where.id] ?? null));
    global.strapi = { db: { query: jest.fn().mockReturnValue({ findOne }) } };
    return { findOne };
};

const makePlugin = ({ findOne, me }) => ({
    controllers: {
        user: {
            find: jest.fn(),
            count: jest.fn(),
            findOne: findOne ?? jest.fn(),
            me: me ?? jest.fn()
        }
    },
    routes: {
        'content-api': {
            routes: [
                { method: 'GET', path: '/users/me', handler: 'user.me', config: { prefix: '' } },
                {
                    method: 'PUT',
                    path: '/users/:id',
                    handler: 'user.update',
                    config: { prefix: '' }
                },
                {
                    method: 'POST',
                    path: '/auth/change-password',
                    handler: 'auth.changePassword',
                    config: { middlewares: ['plugin::users-permissions.rateLimit'], prefix: '' }
                }
            ]
        }
    }
});

const makeCtx = ({ userId = 1, id, query = {}, accountType } = {}) => ({
    params: { id: id === undefined ? undefined : String(id) },
    query,
    state: { user: userId ? { id: userId, ...(accountType ? { accountType } : {}) } : undefined },
    body: undefined,
    notFound: jest.fn(),
    forbidden: jest.fn(),
    unauthorized: jest.fn()
});

/** A stock findOne that answers with the requested row, as the plugin would. */
const stockFindOne = () =>
    jest.fn((ctx) => {
        ctx.body = USERS[ctx.params.id] ? sanitizedRow(ctx.params.id) : null;
    });

describe('users-permissions extension', () => {
    beforeEach(() => {
        mockStrapi();
    });

    afterEach(() => {
        delete global.strapi;
    });

    it('refuses to boot when a stock handler is missing', () => {
        const plugin = makePlugin({});
        delete plugin.controllers.user.me;

        expect(() => extendUsersPermissions(plugin)).toThrow(/user\.me/);
    });

    describe('user.find and user.count', () => {
        // Both accept `filters`, so either one would enumerate email addresses.
        it('are closed regardless of the role permission', async () => {
            const plugin = extendUsersPermissions(makePlugin({}));

            for (const action of ['find', 'count']) {
                const ctx = makeCtx();
                await plugin.controllers.user[action](ctx);
                expect(ctx.forbidden).toHaveBeenCalled();
            }
        });
    });

    describe('user.findOne', () => {
        it('answers 403 without a user (API token)', async () => {
            const findOne = stockFindOne();
            const plugin = extendUsersPermissions(makePlugin({ findOne }));
            const ctx = makeCtx({ userId: null, id: 2 });

            await plugin.controllers.user.findOne(ctx);

            expect(ctx.forbidden).toHaveBeenCalled();
            expect(findOne).not.toHaveBeenCalled();
        });

        it('answers 404 for an unknown user', async () => {
            const findOne = stockFindOne();
            const plugin = extendUsersPermissions(makePlugin({ findOne }));
            const ctx = makeCtx({ id: 999 });

            await plugin.controllers.user.findOne(ctx);

            expect(ctx.notFound).toHaveBeenCalledWith('User not found');
            expect(findOne).not.toHaveBeenCalled();
        });

        it('answers 404 when the profile visibility does not reach the caller', async () => {
            const findOne = stockFindOne();
            const plugin = extendUsersPermissions(makePlugin({ findOne }));
            // User 3 is visible to their own school only; user 1 is elsewhere.
            const ctx = makeCtx({ id: 3 });

            await plugin.controllers.user.findOne(ctx);

            expect(ctx.notFound).toHaveBeenCalledWith('User not found');
            expect(findOne).not.toHaveBeenCalled();
        });

        it('answers 404 to a pupil group asking for a teacher', async () => {
            const findOne = stockFindOne();
            const plugin = extendUsersPermissions(makePlugin({ findOne }));
            const ctx = makeCtx({ userId: 5, id: 1 });

            await plugin.controllers.user.findOne(ctx);

            expect(ctx.notFound).toHaveBeenCalled();
            expect(findOne).not.toHaveBeenCalled();
        });

        it('answers 404 to a teacher asking for a pupil group', async () => {
            const findOne = stockFindOne();
            const plugin = extendUsersPermissions(makePlugin({ findOne }));
            const ctx = makeCtx({ userId: 1, id: 5 });

            await plugin.controllers.user.findOne(ctx);

            expect(ctx.notFound).toHaveBeenCalled();
        });

        it('returns a visible tandem teacher without email when contact is not allowed', async () => {
            const plugin = extendUsersPermissions(makePlugin({ findOne: stockFindOne() }));
            const ctx = makeCtx({ id: 2 });

            await plugin.controllers.user.findOne(ctx);

            expect(ctx.notFound).not.toHaveBeenCalled();
            expect(ctx.body).toMatchObject({ id: 2, username: 'user2', canContact: false });
            expect(ctx.body).not.toHaveProperty('email');
            expect(ctx.body).not.toHaveProperty('allowedToContact');
            expect(ctx.body).not.toHaveProperty('profileVisibility');
            expect(ctx.body).not.toHaveProperty('schoolEditRights');
        });

        it('returns the email together with canContact when contact is allowed', async () => {
            USERS[2].allowedToContact = 'school_and_tandem';
            try {
                const plugin = extendUsersPermissions(makePlugin({ findOne: stockFindOne() }));
                const ctx = makeCtx({ id: 2 });

                await plugin.controllers.user.findOne(ctx);

                expect(ctx.body).toMatchObject({ email: 'user2@example.org', canContact: true });
            } finally {
                USERS[2].allowedToContact = 'school';
            }
        });

        it('reduces a foreign school the caller may not see (own school hidden by profileVisibility)', async () => {
            const plugin = extendUsersPermissions(makePlugin({ findOne: stockFindOne() }));
            const ctx = makeCtx({ id: 6 });

            await plugin.controllers.user.findOne(ctx);

            expect(ctx.body.school).toEqual({
                id: 40,
                documentId: 'school-40',
                name: 'Target School',
                profileVisibility: 'school'
            });
        });

        it('keeps a foreign school intact when its visibility is everybody', async () => {
            const plugin = extendUsersPermissions(makePlugin({ findOne: stockFindOne() }));
            const ctx = makeCtx({ id: 7 });

            await plugin.controllers.user.findOne(ctx);

            expect(ctx.body.school).toEqual({
                id: 41,
                documentId: 'school-41',
                name: 'Open School',
                profileVisibility: 'everybody',
                galleryImages: [{ id: 100 }]
            });
        });

        it('keeps the same school intact regardless of its own visibility', async () => {
            const plugin = extendUsersPermissions(makePlugin({ findOne: stockFindOne() }));
            const ctx = makeCtx({ id: 8 });

            await plugin.controllers.user.findOne(ctx);

            expect(ctx.body.school).toEqual({
                id: 10,
                documentId: 'school-10',
                name: 'Own School',
                profileVisibility: 'school',
                galleryImages: [{ id: 101 }]
            });
        });

        it('hands the stock handler only the allowlisted populate', async () => {
            const findOne = stockFindOne();
            const plugin = extendUsersPermissions(makePlugin({ findOne }));
            const ctx = makeCtx({
                id: 2,
                query: {
                    filters: { email: { $startsWith: 'a' } },
                    populate: ['school', 'school.members', 'profilePicture']
                }
            });

            await plugin.controllers.user.findOne(ctx);

            expect(findOne.mock.calls[0][0].query).toEqual({
                populate: ['school', 'profilePicture']
            });
        });

        it('returns the own record unreduced', async () => {
            const plugin = extendUsersPermissions(makePlugin({ findOne: stockFindOne() }));
            const ctx = makeCtx({ id: 1 });

            await plugin.controllers.user.findOne(ctx);

            expect(ctx.body).toEqual(sanitizedRow(1));
        });

        // Stock behavior on a miss: the body is null, which Koa turns into a 204.
        it('answers 404 when the stock controller found nothing after all', async () => {
            const findOne = jest.fn((ctx) => {
                ctx.body = null;
            });
            const plugin = extendUsersPermissions(makePlugin({ findOne }));
            const ctx = makeCtx({ id: 2 });

            await plugin.controllers.user.findOne(ctx);

            expect(ctx.notFound).toHaveBeenCalledWith('User not found');
        });
    });

    describe('user.me', () => {
        const stockMe = () =>
            jest.fn((ctx) => {
                ctx.body = {
                    ...sanitizedRow(1),
                    school: {
                        ...school(10),
                        members: [
                            sanitizedRow(1),
                            {
                                ...sanitizedRow(4),
                                id: 4,
                                accountType: 'teacher',
                                allowedToContact: 'nobody',
                                schoolEditRights: 'editor'
                            },
                            sanitizedRow(5)
                        ]
                    }
                };
            });

        it('keeps the own record and reduces the colleagues populated under school.members', async () => {
            const me = stockMe();
            const plugin = extendUsersPermissions(makePlugin({ me }));
            const ctx = makeCtx();

            await plugin.controllers.user.me(ctx);

            const [own, colleague, pupil] = ctx.body.school.members;
            expect(ctx.body.email).toBe('user1@example.org');
            expect(own).toEqual(sanitizedRow(1));
            expect(colleague).toMatchObject({
                id: 4,
                canContact: false,
                schoolEditRights: 'editor'
            });
            expect(colleague).not.toHaveProperty('email');
            expect(colleague).not.toHaveProperty('profileVisibility');
            expect(pupil).toEqual({
                id: 5,
                documentId: 'user-5',
                username: 'user5',
                accountType: 'pupils_group',
                school: school(10)
            });
        });

        it('drops filters nested in populate before the stock handler runs', async () => {
            const me = stockMe();
            const plugin = extendUsersPermissions(makePlugin({ me }));
            const ctx = makeCtx({
                query: {
                    populate: {
                        school: {
                            populate: { members: { filters: { email: { $startsWith: 'a' } } } }
                        }
                    }
                }
            });

            await plugin.controllers.user.me(ctx);

            expect(me.mock.calls[0][0].query).toEqual({ populate: ['school', 'school.members'] });
        });

        it('leaves a response without school members untouched', async () => {
            const me = jest.fn((ctx) => {
                ctx.body = sanitizedRow(1);
            });
            const plugin = extendUsersPermissions(makePlugin({ me }));
            const ctx = makeCtx();

            await plugin.controllers.user.me(ctx);

            expect(ctx.body).toEqual(sanitizedRow(1));
        });

        it('reduces tandem schools by their own visibility, keeping school_and_tandem and everybody intact', async () => {
            const me = jest.fn((ctx) => {
                ctx.body = {
                    ...sanitizedRow(1),
                    school: {
                        ...school(10),
                        tandemSchools: [
                            {
                                id: 20,
                                documentId: 'school-20',
                                name: 'Hidden Tandem',
                                profileVisibility: 'school',
                                galleryImages: [{ id: 1 }]
                            },
                            {
                                id: 21,
                                documentId: 'school-21',
                                name: 'Tandem-visible Tandem',
                                profileVisibility: 'school_and_tandem',
                                galleryImages: [{ id: 2 }]
                            },
                            {
                                id: 22,
                                documentId: 'school-22',
                                name: 'Public Tandem',
                                profileVisibility: 'everybody',
                                galleryImages: [{ id: 3 }]
                            }
                        ]
                    }
                };
            });
            const plugin = extendUsersPermissions(makePlugin({ me }));
            const ctx = makeCtx();

            await plugin.controllers.user.me(ctx);

            const [hidden, tandemVisible, everybody] = ctx.body.school.tandemSchools;
            expect(hidden).toEqual({
                id: 20,
                documentId: 'school-20',
                name: 'Hidden Tandem',
                profileVisibility: 'school'
            });
            expect(tandemVisible).toEqual({
                id: 21,
                documentId: 'school-21',
                name: 'Tandem-visible Tandem',
                profileVisibility: 'school_and_tandem',
                galleryImages: [{ id: 2 }]
            });
            expect(everybody).toEqual({
                id: 22,
                documentId: 'school-22',
                name: 'Public Tandem',
                profileVisibility: 'everybody',
                galleryImages: [{ id: 3 }]
            });
        });

        it('reduces every tandem school for a pupil-group viewer, whatever its visibility', async () => {
            const me = jest.fn((ctx) => {
                ctx.body = {
                    ...sanitizedRow(5),
                    school: {
                        ...school(10),
                        tandemSchools: [
                            {
                                id: 22,
                                documentId: 'school-22',
                                name: 'Public Tandem',
                                profileVisibility: 'everybody',
                                galleryImages: [{ id: 3 }]
                            }
                        ]
                    }
                };
            });
            const plugin = extendUsersPermissions(makePlugin({ me }));
            const ctx = makeCtx({ userId: 5, accountType: 'pupils_group' });

            await plugin.controllers.user.me(ctx);

            expect(ctx.body.school.tandemSchools[0]).toEqual({
                id: 22,
                documentId: 'school-22',
                name: 'Public Tandem',
                profileVisibility: 'everybody'
            });
        });
    });

    describe('user write routes', () => {
        const routes = () => extendUsersPermissions(makePlugin({})).routes['content-api'].routes;
        const indexOf = (method, path) =>
            routes().findIndex((route) => route.method === method && route.path === path);

        // koa-router takes the first match, so behind the stock route `me` would be read as an id.
        it('registers PUT /users/me in front of PUT /users/:id', () => {
            const me = indexOf('PUT', '/users/me');

            expect(me).toBeGreaterThanOrEqual(0);
            expect(me).toBeLessThan(indexOf('PUT', '/users/:id'));
            expect(routes()[me].handler).toBe('user.updateMe');
        });

        it('guards the school edit rights route with its policy', () => {
            const route = routes()[indexOf('PUT', '/users/:id/school-edit-rights')];

            expect(route.handler).toBe('user.setSchoolEditRights');
            expect(route.config.policies).toEqual(['global::can-set-school-edit-rights']);
        });

        it('guards the stock change-password route, keeping its config', () => {
            const route = routes()[indexOf('POST', '/auth/change-password')];

            expect(route.config).toEqual({
                middlewares: ['plugin::users-permissions.rateLimit'],
                prefix: '',
                policies: ['global::can-change-password']
            });
        });

        it('refuses to boot when the change-password route is missing', () => {
            const plugin = makePlugin({});
            plugin.routes['content-api'].routes = plugin.routes['content-api'].routes.filter(
                ({ handler }) => handler !== 'auth.changePassword'
            );

            expect(() => extendUsersPermissions(plugin)).toThrow(/change-password/);
        });

        // Stock update writes any field of any user and carries no policy.
        it('closes stock user.update regardless of the role permission', async () => {
            const plugin = extendUsersPermissions(makePlugin({}));
            const ctx = makeCtx();

            await plugin.controllers.user.update(ctx);

            expect(ctx.forbidden).toHaveBeenCalled();
        });
    });

    describe('writes', () => {
        const OWN = { id: 1, documentId: 'user-1' };

        const mockWrites = () => {
            const update = jest.fn(({ data }) => Promise.resolve({ ...OWN, ...data }));
            const edit = jest.fn((id, data) => Promise.resolve({ id: Number(id), ...data }));
            global.strapi = {
                documents: jest.fn().mockReturnValue({ update }),
                plugin: jest.fn().mockReturnValue({ service: () => ({ edit }) }),
                getModel: () => ({
                    attributes: { schoolEditRights: { enum: ['member', 'editor', 'admin'] } }
                }),
                log: { warn: jest.fn() }
            };
            return { update, edit };
        };

        const makeWriteCtx = ({ user = OWN, id, body } = {}) => ({
            params: { id },
            state: { user, auth: { strategy: { name: 'users-permissions' } } },
            request: { body },
            send: jest.fn(),
            badRequest: jest.fn(),
            forbidden: jest.fn()
        });

        const controllers = () => extendUsersPermissions(makePlugin({})).controllers.user;

        describe('user.updateMe', () => {
            const FULL_PROFILE = {
                firstname: 'Alex',
                lastname: 'Beispiel',
                pronouns: 'pronouns_she',
                job: { text: 'Teacher' },
                additionalRole: { text: 'Head of year' },
                interests: { text: 'Robotics' },
                spokenLanguages: { set: ['1'] },
                subjects: { set: ['2'] },
                allowedToContact: 'school',
                profileVisibility: 'everybody',
                hasSeenWelcome: true
            };

            it('covers exactly the fields the fixture sends', () => {
                expect(Object.keys(FULL_PROFILE).sort()).toEqual([...WRITABLE_FIELDS].sort());
            });

            it('writes every allowlisted field on the own record and sends it sanitized', async () => {
                const { update } = mockWrites();
                const ctx = makeWriteCtx({ body: FULL_PROFILE });

                await controllers().updateMe(ctx);

                expect(update).toHaveBeenCalledWith({
                    documentId: OWN.documentId,
                    data: FULL_PROFILE,
                    populate: ['job', 'additionalRole', 'interests']
                });
                expect(ctx.send).toHaveBeenCalledWith(
                    expect.objectContaining({ firstname: 'Alex', sanitized: true })
                );
            });

            it('ignores an id in the URL', async () => {
                const { update } = mockWrites();
                const ctx = makeWriteCtx({ id: '2', body: { firstname: 'x' } });

                await controllers().updateMe(ctx);

                expect(update.mock.calls[0][0].documentId).toBe(OWN.documentId);
            });

            it('answers 403 without a user (API token)', async () => {
                const { update } = mockWrites();
                const ctx = makeWriteCtx({ user: null, body: { firstname: 'x' } });

                await controllers().updateMe(ctx);

                expect(ctx.forbidden).toHaveBeenCalled();
                expect(update).not.toHaveBeenCalled();
            });

            it.each(['password', 'email', 'role', 'accountType', 'school', 'schoolEditRights'])(
                'answers 400 naming the locked field %s',
                async (field) => {
                    const { update } = mockWrites();
                    const ctx = makeWriteCtx({ body: { firstname: 'x', [field]: 'y' } });

                    await controllers().updateMe(ctx);

                    expect(ctx.badRequest).toHaveBeenCalledWith(expect.stringContaining(field), {
                        fields: [field]
                    });
                    expect(update).not.toHaveBeenCalled();
                }
            );

            // A silent drop is how tash lost `jobTitle` after a rename.
            it('answers 400 naming an unknown field', async () => {
                mockWrites();
                const ctx = makeWriteCtx({ body: { jobTitle: 'x' } });

                await controllers().updateMe(ctx);

                expect(ctx.badRequest).toHaveBeenCalledWith(expect.stringContaining('jobTitle'), {
                    fields: ['jobTitle']
                });
            });

            it('answers 400 to a body that is no object', async () => {
                const { update } = mockWrites();
                const ctx = makeWriteCtx({ body: [{ firstname: 'x' }] });

                await controllers().updateMe(ctx);

                expect(ctx.badRequest).toHaveBeenCalled();
                expect(update).not.toHaveBeenCalled();
            });
        });

        describe('user.setSchoolEditRights', () => {
            // The target is a colleague: email and privacy settings must not come back.
            it('writes the rights of the addressed user and sends back only those, sanitized', async () => {
                const { edit } = mockWrites();
                edit.mockResolvedValue({
                    id: 2,
                    documentId: 'user-2',
                    schoolEditRights: 'editor',
                    email: 'user2@example.org',
                    allowedToContact: 'nobody'
                });
                const ctx = makeWriteCtx({ id: '2', body: { schoolEditRights: 'editor' } });

                await controllers().setSchoolEditRights(ctx);

                expect(edit).toHaveBeenCalledWith('2', { schoolEditRights: 'editor' });
                expect(ctx.send).toHaveBeenCalledWith({
                    id: 2,
                    documentId: 'user-2',
                    schoolEditRights: 'editor',
                    sanitized: true
                });
            });

            it('answers 400 when the body carries more than the rights', async () => {
                const { edit } = mockWrites();
                const ctx = makeWriteCtx({
                    id: '2',
                    body: { schoolEditRights: 'editor', firstname: 'x' }
                });

                await controllers().setSchoolEditRights(ctx);

                expect(ctx.badRequest).toHaveBeenCalledWith(expect.any(String), {
                    fields: ['firstname']
                });
                expect(edit).not.toHaveBeenCalled();
            });

            it('answers 400 to a value outside the enumeration', async () => {
                const { edit } = mockWrites();
                const ctx = makeWriteCtx({ id: '2', body: { schoolEditRights: 'owner' } });

                await controllers().setSchoolEditRights(ctx);

                expect(ctx.badRequest).toHaveBeenCalled();
                expect(edit).not.toHaveBeenCalled();
            });
        });
    });
});
