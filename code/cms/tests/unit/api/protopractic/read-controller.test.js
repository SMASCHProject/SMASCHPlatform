// The core controller is what `super.findOne` / `super.update` reach for the stock paths; the
// scoped `find` goes through `strapi.service(uid).find`, mocked below as `serviceFind`.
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
jest.mock('../../../../src/api/protopractic/services/createProtopractice', () => ({
    createProtopractice: jest.fn()
}));
jest.mock('../../../../src/api/protopractic/services/deleteGroupAccounts', () => ({
    deleteGroupAccounts: jest.fn()
}));

const controller = require('../../../../src/api/protopractic/controllers/protopractic');
const { stripTabs, toSummary } = require('../../../../src/api/protopractic/services/readScope');
const { getModel } = require('../../../support/realModels');

const TEACHER = { id: 1, accountType: 'teacher' };
const PUPIL = { id: 5, accountType: 'pupils_group' };
const ADMIN = { id: 9, accountType: 'admin' };

const userRow = (id) => ({
    id,
    documentId: `user-${id}`,
    username: `user${id}`,
    email: `user${id}@example.org`,
    accountType: 'teacher',
    allowedToContact: 'nobody'
});

const ppRow = (documentId) => ({
    id: 1,
    documentId,
    isFinished: false,
    template: { id: 3, documentId: 'tpl' },
    tabs: [{ id: 4, documentId: 'tab-4', title: 'Tab' }],
    base: {
        id: 2,
        title: `PP ${documentId}`,
        owners: [userRow(2)],
        members: [userRow(3)],
        schools: [{ id: 10, documentId: 'school-10', name: 'School', members: [userRow(4)] }]
    }
});

let participating;
let documentsFindMany;
let serviceFind;

beforeEach(() => {
    participating = [];
    documentsFindMany = jest.fn(({ filters }) => {
        const requested = filters.$and[0].documentId.$in;
        return Promise.resolve(
            requested.filter((id) => participating.includes(id)).map((id) => ({ documentId: id }))
        );
    });
    serviceFind = jest.fn().mockResolvedValue({ results: [], pagination: {} });
    global.strapi = {
        getModel,
        service: jest.fn(() => ({ find: serviceFind })),
        documents: jest.fn().mockReturnValue({ findMany: documentsFindMany }),
        db: {
            query: jest.fn().mockReturnValue({
                findOne: jest.fn(({ where }) => Promise.resolve({ id: where.id, school: null })),
                findMany: jest.fn().mockResolvedValue([])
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

const makeCtx = ({ user = TEACHER, query = {}, id } = {}) =>
    withKoaQuery(
        {
            state: { user },
            params: { id },
            forbidden: jest.fn(),
            badRequest: jest.fn(),
            notFound: jest.fn()
        },
        query
    );

describe('protopractic controller: find', () => {
    it('answers 403 without a user (API token)', async () => {
        const ctx = makeCtx({ user: null });

        await controller.find(ctx);

        expect(ctx.forbidden).toHaveBeenCalled();
        expect(serviceFind).not.toHaveBeenCalled();
    });

    it('answers 400 for a filter on an owner email', async () => {
        const ctx = makeCtx({
            query: { filters: { base: { owners: { email: { $startsWith: 'a' } } } } }
        });

        await controller.find(ctx);

        expect(ctx.badRequest).toHaveBeenCalled();
        expect(serviceFind).not.toHaveBeenCalled();
    });

    it('hands the core controller only allowlisted populate paths', async () => {
        const ctx = makeCtx({
            query: {
                filters: { base: { schools: { documentId: 's1' } } },
                populate: {
                    base: {
                        populate: {
                            owners: { filters: { email: { $eq: 'x' } } },
                            schools: { populate: '*' }
                        }
                    }
                }
            }
        });

        await controller.find(ctx);

        expect(ctx.query).toEqual({
            filters: { base: { schools: { documentId: 's1' } } },
            populate: ['base', 'base.owners', 'base.schools']
        });
    });

    it('returns the own protopractices in full and foreign ones as a summary', async () => {
        participating = ['own'];
        serviceFind.mockResolvedValue({
            results: [ppRow('own'), ppRow('foreign')],
            pagination: {}
        });

        const response = await controller.find(makeCtx());
        const [own, foreign] = response.data;

        expect(own.base.owners).toHaveLength(1);
        expect(own.tabs).toHaveLength(1);
        expect(own).not.toHaveProperty('isSummary');
        expect(foreign).toEqual({
            id: 1,
            documentId: 'foreign',
            isFinished: false,
            template: { id: 3, documentId: 'tpl' },
            isSummary: true,
            base: {
                id: 2,
                title: 'PP foreign',
                schools: [{ id: 10, documentId: 'school-10', name: 'School' }]
            }
        });
    });

    it('reduces the users populated into full protopractices', async () => {
        participating = ['own'];
        serviceFind.mockResolvedValue({ results: [ppRow('own')], pagination: {} });

        const response = await controller.find(makeCtx());

        expect(response.data[0].base.owners[0]).not.toHaveProperty('email');
        expect(response.data[0].base.schools[0].members[0]).not.toHaveProperty('email');
    });

    it('narrows a pupil group to its own protopractices, keeping the caller filters', async () => {
        const ctx = makeCtx({ user: PUPIL, query: { filters: { isFinished: false } } });

        await controller.find(ctx);

        const { filters } = serviceFind.mock.calls[0][0];
        // The qs round trip stringifies the caller's boolean; it reaches the service as 'false'.
        expect(filters).toEqual({
            $and: [
                { isFinished: 'false' },
                { $or: [{ base: { owners: { id: 5 } } }, { base: { members: { id: 5 } } }] }
            ]
        });
    });

    it('gives platform admins every protopractice in full', async () => {
        serviceFind.mockResolvedValue({ results: [ppRow('foreign')], pagination: {} });

        const response = await controller.find(makeCtx({ user: ADMIN }));

        expect(response.data[0]).not.toHaveProperty('isSummary');
        expect(response.data[0].tabs).toHaveLength(1);
        expect(documentsFindMany).not.toHaveBeenCalled();
    });
});

describe('protopractic controller: findOne', () => {
    it('answers 404 to a non-participant without loading the protopractice', async () => {
        const ctx = makeCtx({ id: 'foreign' });

        await controller.findOne(ctx);

        expect(ctx.notFound).toHaveBeenCalled();
        expect(mockCore.findOne).not.toHaveBeenCalled();
    });

    it('answers a participant with the reduced protopractice', async () => {
        participating = ['own'];
        mockCore.findOne.mockResolvedValue({ data: ppRow('own'), meta: {} });

        const response = await controller.findOne(makeCtx({ id: 'own' }));

        expect(response.data.documentId).toBe('own');
        expect(response.data.base.members[0]).not.toHaveProperty('email');
    });

    it('lets a platform admin open any protopractice', async () => {
        mockCore.findOne.mockResolvedValue({ data: ppRow('foreign'), meta: {} });

        const response = await controller.findOne(makeCtx({ user: ADMIN, id: 'foreign' }));

        expect(response.data.documentId).toBe('foreign');
    });

    it('answers 404 when the core controller finds nothing', async () => {
        mockCore.findOne.mockResolvedValue({ data: null, meta: {} });
        const ctx = makeCtx({ user: ADMIN, id: 'missing' });

        await controller.findOne(ctx);

        expect(ctx.notFound).toHaveBeenCalled();
    });

    it('answers 403 without a user', async () => {
        const ctx = makeCtx({ user: null, id: 'own' });

        await controller.findOne(ctx);

        expect(ctx.forbidden).toHaveBeenCalled();
    });
});

describe('protopractic controller: teachers-only tabs', () => {
    /** tab-4 is open with one flagged subtab; tab-t is teachers-only with a subtab of its own. */
    const ppWithTeachersTabs = () => ({
        ...ppRow('own'),
        tabs: [
            {
                id: 4,
                documentId: 'tab-4',
                subtabs: [{ documentId: 'sub-ok' }, { documentId: 'sub-flagged' }],
                localizations: [
                    {
                        id: 40,
                        documentId: 'tab-4',
                        subtabs: [{ documentId: 'sub-ok' }, { documentId: 'sub-flagged' }]
                    }
                ]
            },
            {
                id: 6,
                documentId: 'tab-t',
                isTeachersOnly: true,
                subtabs: [{ documentId: 'sub-t' }],
                localizations: []
            }
        ]
    });

    let tabFindMany;

    beforeEach(() => {
        participating = ['own'];
        tabFindMany = jest.fn().mockResolvedValue([
            { documentId: 'tab-t', subtabs: [{ documentId: 'sub-t' }] },
            { documentId: 'sub-flagged', subtabs: [] }
        ]);
        const userQuery = global.strapi.db.query();
        global.strapi.db.query = jest.fn((uid) =>
            uid === 'api::tab.tab' ? { findMany: tabFindMany } : userQuery
        );
    });

    /** What a pupil group should see of `ppWithTeachersTabs`. */
    const OPEN_TABS = { tabs: ['tab-4'], subtabs: ['sub-ok'], localizedSubtabs: ['sub-ok'] };

    const tabsOf = (row) => {
        const ids = (tabs) => tabs.map(({ documentId }) => documentId);
        return {
            tabs: ids(row.tabs),
            subtabs: ids(row.tabs[0].subtabs),
            localizedSubtabs: ids(row.tabs[0].localizations[0].subtabs)
        };
    };

    it('strips them from findOne for a pupil group', async () => {
        mockCore.findOne.mockResolvedValue({ data: ppWithTeachersTabs(), meta: {} });

        const response = await controller.findOne(makeCtx({ user: PUPIL, id: 'own' }));

        expect(tabsOf(response.data)).toEqual(OPEN_TABS);
        expect(tabFindMany.mock.calls[0][0].where.documentId.$in.sort()).toEqual([
            'sub-flagged',
            'sub-ok',
            'sub-t',
            'tab-4',
            'tab-t'
        ]);
    });

    it('strips them from find for a pupil group', async () => {
        serviceFind.mockResolvedValue({ results: [ppWithTeachersTabs()], pagination: {} });

        const response = await controller.find(makeCtx({ user: PUPIL }));

        expect(tabsOf(response.data[0])).toEqual(OPEN_TABS);
    });

    it('keeps them for teachers', async () => {
        mockCore.findOne.mockResolvedValue({ data: ppWithTeachersTabs(), meta: {} });

        const response = await controller.findOne(makeCtx({ id: 'own' }));

        expect(response.data.tabs).toHaveLength(2);
        expect(tabFindMany).not.toHaveBeenCalled();
    });
});

describe('protopractic controller: update', () => {
    it('drops the query string and delegates to the core controller', async () => {
        const ctx = makeCtx({
            id: 'own',
            query: { populate: { base: { populate: { owners: { filters: { email: 'x' } } } } } }
        });
        mockCore.update.mockResolvedValue({ data: { documentId: 'own' }, meta: {} });

        const response = await controller.update(ctx);

        expect(ctx.query).toEqual({});
        expect(mockCore.update).toHaveBeenCalledWith(ctx);
        expect(response).toEqual({ data: { documentId: 'own' }, meta: {} });
    });
});

describe('toSummary', () => {
    it('keeps a base without schools free of a schools key', () => {
        const { base, ...row } = ppRow('x');
        const summary = toSummary({ ...row, base: { id: 2, title: 'T' } });

        expect(summary.base).toEqual({ id: 2, title: 'T' });
        expect(summary).not.toHaveProperty('tabs');
    });
});

describe('stripTabs', () => {
    it('leaves a row without populated tabs untouched', () => {
        const { tabs, ...row } = ppRow('x');

        expect(stripTabs(row, new Set(['tab-4']))).toEqual(row);
    });

    it('drops hidden subtabs of a tab without populated localizations', () => {
        const row = {
            ...ppRow('x'),
            tabs: [{ documentId: 'tab-4', subtabs: [{ documentId: 'sub-x' }] }]
        };

        expect(stripTabs(row, new Set(['sub-x'])).tabs).toEqual([
            { documentId: 'tab-4', subtabs: [] }
        ]);
    });
});
