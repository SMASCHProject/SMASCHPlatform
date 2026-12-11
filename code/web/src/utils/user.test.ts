import { SchoolEditRights } from '../types';
import { school, teacher } from '../tests';
import { hasEditRights, isSchoolOfUser } from './user';

describe('isSchoolOfUser', () => {
    it('matches by documentId when the user carries a school', () => {
        const user = teacher({ school: school({ documentId: 'school-1' }) });
        expect(isSchoolOfUser(school({ documentId: 'school-1' }), user)).toBe(true);
        expect(isSchoolOfUser(school({ documentId: 'other' }), user)).toBe(false);
    });

    it('falls back to the school member list when the user has no school', () => {
        const user = teacher({ id: 42, school: undefined });
        expect(isSchoolOfUser(school({ members: [{ id: 42 }] as never }), user)).toBe(true);
        expect(isSchoolOfUser(school({ members: [{ id: 99 }] as never }), user)).toBe(false);
    });
});

describe('hasEditRights', () => {
    it.each([
        [SchoolEditRights.Admin, true],
        [SchoolEditRights.Editor, true],
        [SchoolEditRights.Member, false]
    ])('%s -> %s', (schoolEditRights, expected) => {
        expect(hasEditRights(teacher({ schoolEditRights }))).toBe(expected);
    });
});
