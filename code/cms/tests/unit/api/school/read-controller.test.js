// The core controller is what `super.find` / `super.findOne` / `super.update` reach for the
// stock paths; the scoped logged-in `find` goes through `strapi.service(uid).find`, mocked below
// as `serviceFind`.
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

const controller = require('../../../../src/api/school/controllers/school');
const {
    canViewSchool,
    reduceSchoolForViewer,
    visibleSchoolsFilter
} = require('../../../../src/api/school/services/readScope');
const { SchoolRelation } = require('../../../../src/features/policies/user-visibility');
const { API_TOKEN_STRATEGY } = require('../../../support/authStrategies');
const { getModel } = require('../../../support/realModels');

const school = (id, tandemIds = []) => ({
    id,
    documentId: `school-${id}`,
    tandemSchools: tandemIds.map((tandemId) => ({ id: tandemId, documentId: `school-${tandemId}` }))
});

/** Rows as `findUserForVisibility` loads them, keyed by id. */
const USERS = {
    1: { id: 1, accountType: 'teacher', school: school(10, [20]) },
    2: { id: 2, accountType: 'teacher', school: null },
    5: { id: 5, accountType: 'pupils_group', school: school(10) },
    6: { id: 6, accountType: 'pupils_group', school: null },
    9: { id: 9, accountType: 'admin', school: null }
};

let findFirst;
let serviceFind;

beforeEach(() => {
    findFirst = jest.fn().mockResolvedValue({ documentId: 'school-20' });
    serviceFind = jest.fn().mockResolvedValue({ results: [], pagination: {} });
    global.strapi = {
        getModel,
        service: jest.fn(() => ({ find: serviceFind })),
        documents: jest.fn().mockReturnValue({ findFirst }),
        db: {
            query: jest.fn().mockReturnValue({
                findOne: jest.fn(({ where }) => Promise.resolve(USERS[where.id] ?? null)),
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
    mockCore.find.mockResolvedValue({ data: [], meta: {} });
});

afterEach(() => {
    delete global.strapi;
});

const makeCtx = ({ userId = 1, query = {}, id, strategy = 'users-permissions' } = {}) =>
    withKoaQuery(
        {
            state: {
                user: userId ? { id: userId } : undefined,
                auth: { strategy: { name: strategy } }
            },
            params: { id },
            forbidden: jest.fn(),
            badRequest: jest.fn(),
            notFound: jest.fn()
        },
        query
    );

describe('visibleSchoolsFilter', () => {
    // The tandem relation is one-directional; both directions count.
    it('gives a teacher the own school, visible tandems in either direction and public ones', () => {
        expect(visibleSchoolsFilter(USERS[1])).toEqual({
            $or: [
                { id: 10 },
                { profileVisibility: 'everybody' },
                {
                    $and: [
                        { profileVisibility: 'school_and_tandem' },
                        { $or: [{ id: { $in: [20] } }, { tandemSchools: { id: 10 } }] }
                    ]
                }
            ]
        });
    });

    it('gives a teacher without school only public schools', () => {
        expect(visibleSchoolsFilter(USERS[2])).toEqual({ profileVisibility: 'everybody' });
    });

    it('gives a pupil group only its own school', () => {
        expect(visibleSchoolsFilter(USERS[5])).toEqual({ id: 10 });
        expect(visibleSchoolsFilter(USERS[6])).toEqual({ id: { $in: [] } });
    });

    it('does not filter for platform admins', () => {
        expect(visibleSchoolsFilter(USERS[9])).toBeUndefined();
    });
});

describe('canViewSchool', () => {
    it('lets a platform admin see any school regardless of visibility or relation', () => {
        expect(canViewSchool(USERS[9], { profileVisibility: 'nobody' }, SchoolRelation.NONE)).toBe(
            true
        );
    });

    it('always allows the same school, whatever its visibility', () => {
        expect(canViewSchool(USERS[1], { profileVisibility: 'nobody' }, SchoolRelation.SAME)).toBe(
            true
        );
        // Even for a pupil group, its own school is always visible.
        expect(canViewSchool(USERS[5], { profileVisibility: 'nobody' }, SchoolRelation.SAME)).toBe(
            true
        );
    });

    it('lets a pupil group see only its own school', () => {
        expect(
            canViewSchool(USERS[5], { profileVisibility: 'everybody' }, SchoolRelation.NONE)
        ).toBe(false);
        expect(
            canViewSchool(USERS[5], { profileVisibility: 'everybody' }, SchoolRelation.TANDEM)
        ).toBe(false);
    });

    it('requires a tandem relation for school_and_tandem', () => {
        const visibility = { profileVisibility: 'school_and_tandem' };
        expect(canViewSchool(USERS[1], visibility, SchoolRelation.NONE)).toBe(false);
        expect(canViewSchool(USERS[1], visibility, SchoolRelation.TANDEM)).toBe(true);
    });

    it('lets anyone see an everybody school without a relation', () => {
        expect(
            canViewSchool(USERS[1], { profileVisibility: 'everybody' }, SchoolRelation.NONE)
        ).toBe(true);
    });

    it('fails closed for an unknown or missing visibility', () => {
        expect(canViewSchool(USERS[1], { profileVisibility: 'weird' }, SchoolRelation.NONE)).toBe(
            false
        );
        expect(canViewSchool(USERS[1], {}, SchoolRelation.NONE)).toBe(false);
    });
});

describe('reduceSchoolForViewer', () => {
    it('keeps a visible school untouched', () => {
        const full = {
            id: 20,
            documentId: 'school-20',
            name: 'Tandem',
            profileVisibility: 'everybody',
            galleryImages: [{ id: 1 }]
        };

        expect(reduceSchoolForViewer(full, USERS[1], SchoolRelation.NONE)).toBe(full);
    });

    it('reduces a hidden school to id, documentId, name and profileVisibility', () => {
        const hidden = {
            id: 30,
            documentId: 'school-30',
            name: 'Hidden',
            profileVisibility: 'school',
            galleryImages: [{ id: 1 }]
        };

        expect(reduceSchoolForViewer(hidden, USERS[1], SchoolRelation.NONE)).toEqual({
            id: 30,
            documentId: 'school-30',
            name: 'Hidden',
            profileVisibility: 'school'
        });
    });

    it('passes non-objects through unchanged', () => {
        expect(reduceSchoolForViewer(null, USERS[1], SchoolRelation.NONE)).toBeNull();
    });
});

describe('school controller: find', () => {
    // Only the signup dropdown reads without a session.
    it('gives an API token the names only, whatever it asks for', async () => {
        const ctx = makeCtx({
            userId: null,
            strategy: API_TOKEN_STRATEGY,
            query: {
                populate: ['members'],
                fields: ['name', 'website'],
                filters: { members: { email: { $startsWith: 'a' } } },
                pagination: { pageSize: 100 }
            }
        });

        await controller.find(ctx);

        // The qs round trip stringifies everything; pageSize comes back as '100', not 100.
        expect(ctx.query).toEqual({ fields: ['name'], pagination: { pageSize: '100' } });
        expect(mockCore.find).toHaveBeenCalled();
    });

    it('answers 403 to a request without user or token', async () => {
        const ctx = makeCtx({ userId: null, strategy: 'unknown' });

        await controller.find(ctx);

        expect(ctx.forbidden).toHaveBeenCalled();
        expect(mockCore.find).not.toHaveBeenCalled();
        expect(serviceFind).not.toHaveBeenCalled();
    });

    it('answers 400 for a filter on a member email', async () => {
        const ctx = makeCtx({ query: { filters: { members: { email: { $eq: 'x' } } } } });

        await controller.find(ctx);

        expect(ctx.badRequest).toHaveBeenCalled();
        expect(serviceFind).not.toHaveBeenCalled();
    });

    it('ANDs the visibility with the caller filters and reduces populate', async () => {
        const ctx = makeCtx({
            query: {
                filters: { documentId: ['school-20'] },
                populate: ['members', 'members.school.members', 'tandemSchools.members']
            }
        });

        await controller.find(ctx);

        expect(ctx.query.populate).toEqual(['tandemSchools.members', 'members']);
        const { filters } = serviceFind.mock.calls[0][0];
        expect(filters.$and[0]).toEqual({ documentId: ['school-20'] });
        expect(filters.$and[1]).toEqual(visibleSchoolsFilter(USERS[1]));
    });

    // Same qs round-trip bug as the tab controller's `$in` lists: an empty `$in: []` must reach
    // the service as an actual empty array, not vanish and leave the read unscoped.
    it('scopes a pupil group without a school to an explicit empty match, not a dropped filter', async () => {
        const ctx = makeCtx({ userId: 6 });

        await controller.find(ctx);

        expect(serviceFind.mock.calls[0][0].filters).toEqual({ id: { $in: [] } });
    });

    it('reduces the populated members', async () => {
        serviceFind.mockResolvedValue({
            results: [
                {
                    id: 20,
                    documentId: 'school-20',
                    members: [{ id: 7, email: 'x@example.org', allowedToContact: 'nobody' }]
                }
            ],
            pagination: {}
        });

        const response = await controller.find(makeCtx());

        expect(response.data[0].members[0]).toEqual({ id: 7, canContact: false });
    });
});

describe('school controller: findOne', () => {
    it('answers 404 for a school the caller may not see', async () => {
        findFirst.mockResolvedValue(null);
        const ctx = makeCtx({ id: 'school-30' });

        await controller.findOne(ctx);

        expect(ctx.notFound).toHaveBeenCalled();
        expect(mockCore.findOne).not.toHaveBeenCalled();
        expect(findFirst.mock.calls[0][0].filters).toEqual({
            $and: [{ documentId: 'school-30' }, visibleSchoolsFilter(USERS[1])]
        });
    });

    it('answers a visible school', async () => {
        mockCore.findOne.mockResolvedValue({ data: { id: 20, documentId: 'school-20' }, meta: {} });

        const response = await controller.findOne(makeCtx({ id: 'school-20' }));

        expect(response.data.documentId).toBe('school-20');
    });

    it('lets a platform admin open any school without the visibility check', async () => {
        mockCore.findOne.mockResolvedValue({ data: { id: 30, documentId: 'school-30' }, meta: {} });

        await controller.findOne(makeCtx({ userId: 9, id: 'school-30' }));

        expect(findFirst).not.toHaveBeenCalled();
    });

    it('answers 403 to an API token', async () => {
        const ctx = makeCtx({ userId: null, strategy: API_TOKEN_STRATEGY, id: 'school-10' });

        await controller.findOne(ctx);

        expect(ctx.forbidden).toHaveBeenCalled();
    });

    it('answers 403 when the caller no longer exists', async () => {
        const ctx = makeCtx({ userId: 404, id: 'school-10' });

        await controller.findOne(ctx);

        expect(ctx.forbidden).toHaveBeenCalled();
        expect(mockCore.findOne).not.toHaveBeenCalled();
    });
});

describe('school controller: update', () => {
    it('drops the query string and delegates to the core controller', async () => {
        const ctx = withKoaQuery(
            {
                state: { user: { id: 1 } },
                params: { id: 'school-10' }
            },
            { populate: { members: true } }
        );
        mockCore.update.mockResolvedValue({ data: { id: 10 }, meta: {} });

        const response = await controller.update(ctx);

        expect(ctx.query).toEqual({});
        expect(mockCore.update).toHaveBeenCalledWith(ctx);
        expect(response).toEqual({ data: { id: 10 }, meta: {} });
    });
});
