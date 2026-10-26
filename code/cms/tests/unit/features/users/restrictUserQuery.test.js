const {
    USER_POPULATE,
    ME_POPULATE,
    restrictUserQuery
} = require('../../../../src/features/users/restrictUserQuery');

describe('restrictUserQuery', () => {
    // The stock fetch ANDs the id with the caller's `where`: a 200/404 oracle on any column.
    it('drops filters, fields and sort', () => {
        expect(
            restrictUserQuery(
                {
                    filters: { email: { $startsWith: 'a' } },
                    fields: ['email'],
                    sort: 'email',
                    populate: ['school']
                },
                USER_POPULATE
            )
        ).toEqual({ populate: ['school'] });
    });

    it('drops filters nested in populate', () => {
        const query = {
            populate: {
                school: {
                    populate: {
                        members: { filters: { email: { $eq: 'birte@example.org' } } }
                    }
                }
            }
        };

        expect(restrictUserQuery(query, ME_POPULATE)).toEqual({
            populate: ['school', 'school.members']
        });
    });

    it('keeps the frontend default populate for another user', () => {
        expect(restrictUserQuery({ populate: USER_POPULATE }, USER_POPULATE)).toEqual({
            populate: USER_POPULATE
        });
    });

    it('does not let another user’s record populate school members or tandem schools', () => {
        expect(
            restrictUserQuery(
                { populate: ['school', 'school.members', 'school.tandemSchools', 'role'] },
                USER_POPULATE
            )
        ).toEqual({ populate: ['school'] });
    });

    it('lets the own record populate its school’s members and tandems, but nothing below', () => {
        expect(
            restrictUserQuery(
                {
                    populate: [
                        'school.members',
                        'school.tandemSchools',
                        'school.tandemSchools.members',
                        'school.members.school'
                    ]
                },
                ME_POPULATE
            )
        ).toEqual({ populate: ['school.members', 'school.tandemSchools'] });
    });

    it('ignores the wildcard', () => {
        expect(restrictUserQuery({ populate: '*' }, USER_POPULATE)).toEqual({});
    });
});
