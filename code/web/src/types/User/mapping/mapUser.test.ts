import { rUser } from '../../../tests/fixtures';
import { AccountType, SchoolEditRights } from '../domain/user';
import { RUser } from '../remote/user';
import {
    mapAuthor,
    mapNestedSchoolMember,
    mapNestedSchoolMembers,
    mapPupilsGroup,
    mapSchoolMemberOrAdmin,
    mapUser,
    mapUsers
} from './mapUser';

/*
The remote types are hand-written and describe what the CMS is expected to send, and every
enum-valued field arrives through an unchecked `as` cast. These tests pin the two things that
follow from that: which shapes the mappers refuse outright, and which ones they wave through.
*/

describe('mapUser', () => {
    it('composes the display name from first and last name', () => {
        expect(mapUser(rUser()).username).toBe('Alex Beispiel');
    });

    it('defaults the unpopulated relations to empty lists', () => {
        const mapped = mapUser(rUser());

        expect(mapped).toMatchObject({
            id: 7,
            documentId: 'doc-7',
            type: AccountType.Teacher,
            schoolEditRights: SchoolEditRights.Editor,
            school: undefined,
            profilePicture: undefined
        });
        /*
        Another cast that is not convenience: mapUser is declared as `User | SchoolMember | Admin`,
        and the widest member of that union has neither field. Reading back what the mapper just
        wrote needs a cast -- which is what the call sites do too.
        */
        const teacher = mapped as unknown as { spokenLanguages: unknown[]; subjects: unknown[] };
        expect(teacher.spokenLanguages).toEqual([]);
        expect(teacher.subjects).toEqual([]);
    });

    it('maps user generated content down to text and language', () => {
        const mapped = mapUser(
            rUser({ job: { text: 'Lehrerin', lang: 'de' } as unknown as RUser['job'] })
        );

        expect((mapped as unknown as { job: unknown }).job).toEqual({
            text: 'Lehrerin',
            lang: 'de'
        });
    });

    it('hands a group account to mapPupilsGroup', () => {
        const mapped = mapUser(
            rUser({ accountType: 'pupils_group', firstname: null, lastname: null })
        );

        expect(mapped).toMatchObject({
            type: AccountType.Pupils,
            username: 'alex',
            schoolEditRights: SchoolEditRights.Member
        });
    });

    // A teacher without a name would show up as an empty row everywhere, so this fails loudly.
    it.each([
        ['no first name', { firstname: null }],
        ['no last name', { lastname: null }]
    ])('throws for a teacher with %s', (_case, overrides) => {
        expect(() => mapUser(rUser(overrides))).toThrow('id 7');
    });

    /*
    The counterpart: none of the enum-valued fields is validated. An accountType the domain does
    not know passes straight through as the `type` of the mapped user. Worth knowing before
    trusting a `type ===` comparison downstream.
    */
    it('passes an unknown accountType through unchecked', () => {
        const mapped = mapUser(rUser({ accountType: 'headmaster' as RUser['accountType'] }));

        expect(mapped.type).toBe('headmaster');
        expect(Object.values(AccountType)).not.toContain(mapped.type);
    });

    /*
    `password` is write-only and no longer part of `RUser`/`User`. The CMS sanitizes it out of
    every read response, but these tests simulate an unsanitized one anyway -- a record that
    still carries the field must not leak it into the mapped domain object.
    */
    it('drops the password even when the remote record still carries one', () => {
        const unsanitized = { ...rUser(), password: 'hashed' } as unknown as RUser;

        const mapped = mapUser(unsanitized) as unknown as Record<string, unknown>;

        expect(mapped).not.toHaveProperty('password');
    });

    it('drops the password for a group account as well', () => {
        const unsanitized = {
            ...rUser({ accountType: 'pupils_group', firstname: null, lastname: null }),
            password: 'hashed'
        } as unknown as RUser;

        const mapped = mapUser(unsanitized) as unknown as Record<string, unknown>;

        expect(mapped).not.toHaveProperty('password');
    });

    /*
    `canContact` and a possibly missing `email` are the CMS's per-caller visibility fields
    (`user.findOne` / `user.me`): present for a foreign user, absent for the viewer's own record.
    */
    it('carries canContact and a missing email through for a foreign user', () => {
        const mapped = mapUser(rUser({ canContact: false, email: undefined }));

        expect(mapped).toMatchObject({ canContact: false, email: undefined });
    });

    it('carries a truthy canContact through when the caller may contact the user', () => {
        const mapped = mapUser(rUser({ canContact: true }));

        expect(mapped).toMatchObject({ canContact: true, email: 'alex.beispiel@example.org' });
    });
});

describe('mapSchoolMemberOrAdmin', () => {
    /*
    `SchoolMember` and `Admin` declare no timestamps, and nothing reads them off a user -- the
    mapper used to parse and spread them anyway, where no consumer could see them.
    */
    it('does not carry timestamps', () => {
        const mapped = mapSchoolMemberOrAdmin(rUser()) as unknown as Record<string, unknown>;

        expect(mapped.createdAt).toBeUndefined();
        expect(mapped.updatedAt).toBeUndefined();
    });

    it('refuses a group account', () => {
        expect(() => mapSchoolMemberOrAdmin(rUser({ accountType: 'pupils_group' }))).toThrow(
            'pupil group account'
        );
    });

    it('refuses a member without a name', () => {
        expect(() => mapSchoolMemberOrAdmin(rUser({ lastname: null }))).toThrow('id 7');
    });

    it('carries canContact through', () => {
        const mapped = mapSchoolMemberOrAdmin(rUser({ canContact: true }));

        expect(mapped).toMatchObject({ canContact: true });
    });
});

describe('mapNestedSchoolMember', () => {
    it.each([
        ['undefined', undefined],
        ['null', null]
    ])('returns undefined for %s instead of throwing', (_case, value) => {
        expect(mapNestedSchoolMember(value)).toBeUndefined();
    });

    // Deliberately no throw here: a nameless member inside a populated school must not take the
    // whole school down. The username is the fallback.
    it('falls back to the username when the name is missing', () => {
        const mapped = mapNestedSchoolMember(rUser({ firstname: null, lastname: null }));

        expect(mapped?.username).toBe('alex');
    });

    // `me`'s `school.members` rows are stripped like a foreign user -- a colleague's email is
    // missing unless `canContact` is true.
    it('carries canContact and a missing email through', () => {
        const mapped = mapNestedSchoolMember(rUser({ canContact: false, email: undefined }));

        expect(mapped).toMatchObject({ canContact: false, email: undefined });
    });
});

describe('mapAuthor', () => {
    it('names an unknown author instead of returning undefined', () => {
        expect(mapAuthor(null)).toEqual({ id: 0, username: 'Unknown User' });
    });

    it('uses the full name when there is one', () => {
        expect(mapAuthor(rUser())).toMatchObject({ id: 7, username: 'Alex Beispiel' });
    });

    it('falls back to the username', () => {
        expect(mapAuthor(rUser({ firstname: null })).username).toBe('alex');
    });
});

describe('list mappers', () => {
    it('map an absent list to an empty one', () => {
        expect(mapUsers()).toEqual([]);
        expect(mapNestedSchoolMembers()).toEqual([]);
    });

    it('map every entry they are given', () => {
        expect(mapUsers([rUser(), rUser({ id: 8 })])).toHaveLength(2);
        expect(mapNestedSchoolMembers([rUser(), rUser({ id: 8 })])).toHaveLength(2);
    });

    // mapUsers has no guard of its own -- one broken record fails the whole list.
    it('mapUsers propagates a single unmappable record', () => {
        expect(() => mapUsers([rUser(), rUser({ id: 8, lastname: null })])).toThrow('id 8');
    });
});

describe('mapPupilsGroup', () => {
    it('keeps the group name and marks the account type', () => {
        expect(
            mapPupilsGroup(rUser({ accountType: 'pupils_group', username: 'group-a' }))
        ).toMatchObject({
            type: AccountType.Pupils,
            username: 'group-a',
            schoolEditRights: SchoolEditRights.Member
        });
    });
});
