const {
    requestedPaths,
    allowlistPopulate
} = require('../../../../src/features/queries/populateAllowlist');

describe('requestedPaths', () => {
    it('reads strings, comma lists and arrays', () => {
        expect(requestedPaths('school')).toEqual(['school']);
        expect(requestedPaths('school,profilePicture')).toEqual(['school', 'profilePicture']);
        expect(requestedPaths(['school.members', 'job'])).toEqual(['school.members', 'job']);
    });

    it('reads nested object populates as dot paths', () => {
        expect(
            requestedPaths({ school: { populate: { members: true } }, profilePicture: true })
        ).toEqual(['school', 'school.members', 'profilePicture']);
    });

    it('reads nested string and array populates as dot paths', () => {
        expect(requestedPaths({ school: { populate: 'galleryImages,members' } })).toEqual([
            'school',
            'school.galleryImages',
            'school.members'
        ]);
        expect(requestedPaths({ school: { populate: ['galleryImages'] } })).toEqual([
            'school',
            'school.galleryImages'
        ]);
    });

    it('turns a nested wildcard into a path no allowlist contains', () => {
        expect(requestedPaths({ school: { populate: '*' } })).toEqual(['school', 'school.*']);
    });

    it('ignores everything but field names in the object form', () => {
        expect(
            requestedPaths({
                school: {
                    filters: { members: { email: { $startsWith: 'a' } } },
                    fields: ['name'],
                    populate: true
                }
            })
        ).toEqual(['school']);
    });
});

describe('allowlistPopulate', () => {
    it('keeps only allowlisted paths, in allowlist order', () => {
        expect(allowlistPopulate(['b', 'x', 'a'], ['a', 'b'])).toEqual(['a', 'b']);
    });

    it('answers undefined when nothing allowlisted was asked for', () => {
        expect(allowlistPopulate('*', ['a'])).toBeUndefined();
        expect(allowlistPopulate(undefined, ['a'])).toBeUndefined();
    });
});
