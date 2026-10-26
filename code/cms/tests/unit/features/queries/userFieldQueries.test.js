const {
    filterPaths,
    sortPaths,
    queryReachesUserFields
} = require('../../../../src/features/queries/userFieldQueries');
const { getModel } = require('../../../support/realModels');

const PP = 'api::protopractic.protopractic';

beforeAll(() => {
    global.strapi = { getModel };
});

afterAll(() => {
    delete global.strapi;
});

describe('filterPaths', () => {
    it('names attribute paths and skips operators', () => {
        expect(
            filterPaths({
                $or: [{ base: { owners: { id: 1 } } }, { base: { members: { id: { $eq: 1 } } } }],
                isFinished: { $eq: false }
            })
        ).toEqual([['base', 'owners', 'id'], ['base', 'members', 'id'], ['isFinished']]);
    });
});

describe('sortPaths', () => {
    it('reads strings, comma lists, arrays and objects', () => {
        expect(sortPaths('createdAt:desc,base.title')).toEqual([['createdAt'], ['base', 'title']]);
        expect(sortPaths(['isFinished:asc'])).toEqual([['isFinished']]);
        expect(sortPaths({ base: { owners: { email: 'asc' } } })).toEqual([
            ['base', 'owners', 'email']
        ]);
    });
});

describe('queryReachesUserFields', () => {
    // What the frontend sends: "my protopractices", "protopractices of a school".
    it('lets filters on the id of owners and members through', () => {
        expect(
            queryReachesUserFields(
                {
                    filters: {
                        $or: [{ base: { owners: { id: '1' } } }, { base: { members: { id: '1' } } }]
                    }
                },
                PP
            )
        ).toBe(false);
        expect(
            queryReachesUserFields({ filters: { base: { schools: { documentId: 's1' } } } }, PP)
        ).toBe(false);
    });

    it('catches a filter on an owner email', () => {
        expect(
            queryReachesUserFields(
                { filters: { base: { owners: { email: { $startsWith: 'a' } } } } },
                PP
            )
        ).toBe(true);
    });

    it('catches a filter hidden behind operators', () => {
        expect(
            queryReachesUserFields(
                { filters: { $and: [{ $not: { base: { members: { allowedToContact: 'x' } } } }] } },
                PP
            )
        ).toBe(true);
    });

    it('catches a detour through other relations', () => {
        expect(
            queryReachesUserFields(
                { filters: { base: { schools: { members: { email: { $eq: 'a@b.c' } } } } } },
                PP
            )
        ).toBe(true);
        expect(
            queryReachesUserFields(
                {
                    filters: {
                        template: { protopractics: { base: { owners: { email: { $eq: 'x' } } } } }
                    }
                },
                PP
            )
        ).toBe(true);
    });

    it('catches sorting by a user column', () => {
        expect(queryReachesUserFields({ sort: 'base.owners.email:asc' }, PP)).toBe(true);
        expect(queryReachesUserFields({ sort: 'createdAt:desc' }, PP)).toBe(false);
    });

    it('ignores scalar filters and keys the schema does not know', () => {
        expect(queryReachesUserFields({ filters: { isFinished: false } }, PP)).toBe(false);
        expect(queryReachesUserFields({ filters: { unknown: { email: 'x' } } }, PP)).toBe(false);
    });
});
