// The core controller is what `findWithScope` reaches for validation/sanitization; the actual
// read goes through `strapi.service(uid).find`, mocked below as `serviceFind`.
// createMockCore must run before jest.mock below references it, so this require cannot join the
// src requires further down -- they only resolve once the mock is registered.
// eslint-disable-next-line import-x/order, import-x/newline-after-import
const { createMockCore, withKoaQuery } = require('../../../support/coreController');
const mockCore = createMockCore();

jest.mock('@strapi/strapi', () => ({
    factories: {
        createCoreController: (uid, config) => Object.setPrototypeOf(config(), mockCore)
    }
}));

const controller = require('../../../../src/api/tab/controllers/tab');
const { CONTENT_POPULATE } = require('../../../../src/api/tab/helpers/getFullPopulatedTab');
const {
    findReadableTabIds,
    findTeachersOnlyTabIds
} = require('../../../../src/api/tab/services/readScope');
const { getModel } = require('../../../support/realModels');

const TEACHER = { id: 1, accountType: 'teacher' };
const PUPIL = { id: 5, accountType: 'pupils_group' };
const ADMIN = { id: 9, accountType: 'admin' };

/**
 * Query engine fixture: the protopractice of user 1 links tab-a, a template links tab-t, and the
 * locale rows of tab-a carry different subtabs.
 */
const QUERY_ROWS = {
    'api::protopractic.protopractic': [{ id: 1, tabs: [{ documentId: 'tab-a' }] }],
    'api::pp-template.pp-template': [
        { id: 2, tabs: [{ documentId: 'tab-t' }] },
        { id: 3, tabs: [] }
    ],
    'api::tab.tab': [
        { documentId: 'tab-a', subtabs: [{ documentId: 'sub-de' }] },
        { documentId: 'tab-a', subtabs: [{ documentId: 'sub-en' }] },
        { documentId: 'tab-t', subtabs: null }
    ]
};

let queries;
let serviceFind;

/** Builds a `strapi.db.query` mock from a `{ uid: rows }` map, `findMany` only. */
const dbQueryFrom = (rowsByUid) =>
    jest.fn((uid) => ({
        findMany: jest.fn(() => Promise.resolve(rowsByUid[uid] ?? [])),
        findOne: jest.fn(({ where }) => Promise.resolve({ id: where.id, school: null }))
    }));

beforeEach(() => {
    queries = {};
    serviceFind = jest.fn().mockResolvedValue({ results: [], pagination: {} });
    global.strapi = {
        getModel,
        service: jest.fn(() => ({ find: serviceFind })),
        db: {
            query: jest.fn((uid) => {
                const findMany = jest.fn(() =>
                    Promise.resolve(uid === 'plugin::users-permissions.user' ? [] : QUERY_ROWS[uid])
                );
                queries[uid] = findMany;
                return {
                    findMany,
                    findOne: jest.fn(({ where }) => Promise.resolve({ id: where.id, school: null }))
                };
            })
        }
    };
    mockCore.find.mockReset();
    mockCore.findOne.mockReset();
    mockCore.update.mockReset();
    mockCore.validateQuery.mockClear();
    mockCore.sanitizeQuery.mockClear();
    mockCore.sanitizeOutput.mockClear();
    mockCore.transformResponse.mockClear();
});

afterEach(() => {
    delete global.strapi;
});

const makeCtx = ({ user = TEACHER, query = {} } = {}) =>
    withKoaQuery(
        {
            state: { user },
            forbidden: jest.fn(),
            badRequest: jest.fn()
        },
        query
    );

describe('findReadableTabIds', () => {
    it('collects the protopractice and template tabs with the subtabs of every locale row', async () => {
        const ids = await findReadableTabIds(1);

        expect([...ids].sort()).toEqual(['sub-de', 'sub-en', 'tab-a', 'tab-t']);
        expect(queries['api::protopractic.protopractic'].mock.calls[0][0].where).toEqual({
            $or: [{ base: { owners: { id: 1 } } }, { base: { members: { id: 1 } } }]
        });
    });

    it('excludes the subtabs below a teachers-only tab when hideTeachersOnly is set', async () => {
        global.strapi.db.query = dbQueryFrom({
            'api::protopractic.protopractic': [{ id: 1, tabs: [{ documentId: 'tab-a' }] }],
            'api::pp-template.pp-template': [],
            'api::tab.tab': [
                {
                    documentId: 'tab-a',
                    isTeachersOnly: true,
                    subtabs: [{ documentId: 'sub-hidden' }]
                }
            ]
        });

        const ids = await findReadableTabIds(1, { hideTeachersOnly: true });

        expect([...ids].sort()).toEqual(['tab-a']);
    });

    it('excludes a subtab linked from a flagged row in one locale and an unflagged row in another', async () => {
        global.strapi.db.query = dbQueryFrom({
            'api::protopractic.protopractic': [{ id: 1, tabs: [{ documentId: 'tab-a' }] }],
            'api::pp-template.pp-template': [],
            'api::tab.tab': [
                { documentId: 'tab-a', isTeachersOnly: true, subtabs: [{ documentId: 'sub-x' }] },
                { documentId: 'tab-a', isTeachersOnly: false, subtabs: [{ documentId: 'sub-x' }] }
            ]
        });

        const ids = await findReadableTabIds(1, { hideTeachersOnly: true });

        // Conservative: one flagged locale row is enough to drop the subtab, even though the
        // other locale row links it unflagged.
        expect([...ids].sort()).toEqual(['tab-a']);
    });

    it('keeps the subtabs of a teachers-only tab when hideTeachersOnly is not set', async () => {
        global.strapi.db.query = dbQueryFrom({
            'api::protopractic.protopractic': [{ id: 1, tabs: [{ documentId: 'tab-a' }] }],
            'api::pp-template.pp-template': [],
            'api::tab.tab': [
                {
                    documentId: 'tab-a',
                    isTeachersOnly: true,
                    subtabs: [{ documentId: 'sub-hidden' }]
                }
            ]
        });

        const ids = await findReadableTabIds(1);

        expect([...ids].sort()).toEqual(['sub-hidden', 'tab-a']);
    });
});

describe('findTeachersOnlyTabIds', () => {
    it('returns the flagged tabs among the given ones and the subtabs below them', async () => {
        global.strapi.db.query = dbQueryFrom({
            'api::tab.tab': [
                { documentId: 'tab-t', subtabs: [{ documentId: 'sub-t' }] },
                { documentId: 'sub-flagged', subtabs: null }
            ]
        });

        const ids = await findTeachersOnlyTabIds(['tab-a', 'tab-t', 'sub-flagged']);

        expect([...ids].sort()).toEqual(['sub-flagged', 'sub-t', 'tab-t']);
        const query = global.strapi.db.query.mock.results[0].value.findMany.mock.calls[0][0];
        expect(query.where).toEqual({
            isTeachersOnly: true,
            documentId: { $in: ['tab-a', 'tab-t', 'sub-flagged'] }
        });
    });

    it('does not query for an empty list', async () => {
        const ids = await findTeachersOnlyTabIds([]);

        expect(ids.size).toBe(0);
        expect(global.strapi.db.query).not.toHaveBeenCalled();
    });
});

describe('tab controller: find', () => {
    it('answers 403 without a user (API token)', async () => {
        const ctx = makeCtx({ user: null });

        await controller.find(ctx);

        expect(ctx.forbidden).toHaveBeenCalled();
        expect(serviceFind).not.toHaveBeenCalled();
    });

    it('scopes the caller filters to the readable tabs and sets the populate itself', async () => {
        const ctx = makeCtx({
            query: {
                locale: 'de',
                filters: { documentId: ['tab-a', 'tab-foreign'] },
                populate: { content: { populate: '*' } }
            }
        });

        await controller.find(ctx);

        expect(ctx.query.locale).toBe('de');
        expect(ctx.query.populate).toEqual(CONTENT_POPULATE);
        const { filters } = serviceFind.mock.calls[0][0];
        expect(filters.$and[0]).toEqual({ documentId: ['tab-a', 'tab-foreign'] });
        expect(filters.$and[1].documentId.$in.sort()).toEqual([
            'sub-de',
            'sub-en',
            'tab-a',
            'tab-t'
        ]);
    });

    it('hides teachers-only tabs from pupil groups, NULL counting as not teachers-only', async () => {
        const ctx = makeCtx({ user: PUPIL });

        await controller.find(ctx);

        const { filters } = serviceFind.mock.calls[0][0];
        expect(filters.$and[1]).toEqual({
            $or: [{ isTeachersOnly: false }, { isTeachersOnly: { $null: true } }]
        });
    });

    it('does not scope platform admins', async () => {
        const ctx = makeCtx({ user: ADMIN, query: { filters: { documentId: ['x'] } } });

        await controller.find(ctx);

        expect(serviceFind.mock.calls[0][0].filters).toEqual({ documentId: ['x'] });
        expect(queries['api::protopractic.protopractic']).toBeUndefined();
    });

    // The scope used to be written into ctx.query, whose setter round-trips through qs with
    // arrayLimit 100: an `$in` list of more than 100 ids came back as an object with keys `0`,
    // `1`, … and was silently dropped by the sanitizer, unfiltered. The scope now reaches the
    // service directly, bypassing ctx.query entirely.
    it('passes more than 100 readable tab ids to the service as a real array', async () => {
        const ids = Array.from({ length: 150 }, (_, i) => `tab-${i}`);
        global.strapi.db.query = dbQueryFrom({
            'api::protopractic.protopractic': [
                { id: 1, tabs: ids.map((documentId) => ({ documentId })) }
            ],
            'api::pp-template.pp-template': [],
            'api::tab.tab': ids.map((documentId) => ({ documentId, subtabs: [] }))
        });

        await controller.find(makeCtx());

        const { $in } = serviceFind.mock.calls[0][0].filters.documentId;
        expect(Array.isArray($in)).toBe(true);
        expect($in).toHaveLength(150);
    });

    // Same bug, the other edge: qs does not serialize an empty array at all, so a scope of
    // `$in: []` vanished instead of matching nothing — a user with no readable tabs would have
    // read every tab, unfiltered.
    it('scopes a user with no readable tabs to an explicit empty $in, not a missing scope', async () => {
        global.strapi.db.query = dbQueryFrom({
            'api::protopractic.protopractic': [],
            'api::pp-template.pp-template': [],
            'api::tab.tab': []
        });

        await controller.find(makeCtx());

        expect(serviceFind.mock.calls[0][0].filters).toEqual({ documentId: { $in: [] } });
    });

    it('reduces the authors in the dynamic zone', async () => {
        serviceFind.mockResolvedValue({
            results: [
                {
                    id: 1,
                    documentId: 'tab-a',
                    content: [
                        {
                            __component: 'building-block.bb-post-board',
                            id: 2,
                            postContainer: [
                                {
                                    id: 3,
                                    postSections: [
                                        {
                                            id: 4,
                                            posts: [
                                                {
                                                    id: 5,
                                                    author: { id: 7, email: 'a@example.org' }
                                                }
                                            ]
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                }
            ],
            pagination: {}
        });

        const response = await controller.find(makeCtx());

        const [post] = response.data[0].content[0].postContainer[0].postSections[0].posts;
        expect(post.author).toEqual({ id: 7, canContact: false });
    });
});

describe('tab controller: findOne', () => {
    it('is closed', async () => {
        const ctx = makeCtx();

        await controller.findOne(ctx);

        expect(ctx.forbidden).toHaveBeenCalled();
    });
});
