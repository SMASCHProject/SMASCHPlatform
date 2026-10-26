const {
    SchoolRelation,
    schoolRelation,
    canViewUser,
    canContactUser,
    stripForeignUserFields
} = require('../../../../src/features/policies/user-visibility');

const school = (id, tandemIds = []) => ({
    id,
    documentId: `school-${id}`,
    tandemSchools: tandemIds.map((tandemId) => ({ id: tandemId, documentId: `school-${tandemId}` }))
});

const teacher = (id, schoolRow, privacy = {}) => ({
    id,
    accountType: 'teacher',
    profileVisibility: 'school_and_tandem',
    allowedToContact: 'school',
    school: schoolRow,
    ...privacy
});

describe('schoolRelation', () => {
    it('recognises the same school', () => {
        expect(schoolRelation(teacher(1, school(10)), teacher(2, school(10)))).toBe(
            SchoolRelation.SAME
        );
    });

    // `tandemSchools` is one-directional; the frontend counts either side listing the other.
    it('recognises a tandem listed on the viewer side', () => {
        expect(schoolRelation(teacher(1, school(10, [20])), teacher(2, school(20)))).toBe(
            SchoolRelation.TANDEM
        );
    });

    it('recognises a tandem listed on the target side', () => {
        expect(schoolRelation(teacher(1, school(10)), teacher(2, school(20, [10])))).toBe(
            SchoolRelation.TANDEM
        );
    });

    it('treats unrelated schools and missing schools as none', () => {
        expect(schoolRelation(teacher(1, school(10)), teacher(2, school(30)))).toBe(
            SchoolRelation.NONE
        );
        expect(schoolRelation(teacher(1, null), teacher(2, school(30)))).toBe(SchoolRelation.NONE);
        expect(schoolRelation(teacher(1, school(10)), teacher(2, null))).toBe(SchoolRelation.NONE);
    });
});

describe('canViewUser', () => {
    const viewer = teacher(1, school(10));

    it.each([
        ['nobody', SchoolRelation.SAME, false],
        ['school', SchoolRelation.SAME, true],
        ['school', SchoolRelation.TANDEM, false],
        ['school_and_tandem', SchoolRelation.TANDEM, true],
        ['school_and_tandem', SchoolRelation.NONE, false],
        ['everybody', SchoolRelation.NONE, true],
        [undefined, SchoolRelation.SAME, false]
    ])('profileVisibility %s, relation %s → %s', (level, relation, expected) => {
        const target = teacher(2, school(10), { profileVisibility: level });
        expect(canViewUser(viewer, target, relation)).toBe(expected);
    });

    it('always lets a user view themselves', () => {
        const self = teacher(1, school(10), { profileVisibility: 'nobody' });
        expect(canViewUser(self, self, SchoolRelation.SAME)).toBe(true);
    });

    it('hides everybody from a pupil group', () => {
        const pupil = { id: 5, accountType: 'pupils_group', school: school(10) };
        const target = teacher(2, school(10), { profileVisibility: 'everybody' });
        expect(canViewUser(pupil, target, SchoolRelation.SAME)).toBe(false);
    });

    it('hides a pupil group from teachers', () => {
        const pupil = { id: 5, accountType: 'pupils_group', profileVisibility: 'everybody' };
        expect(canViewUser(viewer, pupil, SchoolRelation.SAME)).toBe(false);
    });

    it('treats a platform admin like a teacher', () => {
        const admin = { id: 9, accountType: 'admin', school: null };
        expect(canViewUser(admin, teacher(2, school(10)), SchoolRelation.NONE)).toBe(false);
        expect(
            canViewUser(
                admin,
                teacher(2, school(10), { profileVisibility: 'everybody' }),
                SchoolRelation.NONE
            )
        ).toBe(true);
    });

    it('denies without a viewer', () => {
        expect(canViewUser(null, teacher(2, school(10)), SchoolRelation.SAME)).toBe(false);
    });
});

describe('canContactUser', () => {
    const viewer = teacher(1, school(10));

    it('follows allowedToContact', () => {
        const target = teacher(2, school(20), { allowedToContact: 'school_and_tandem' });
        expect(canContactUser(viewer, target, SchoolRelation.TANDEM)).toBe(true);
        expect(canContactUser(viewer, target, SchoolRelation.NONE)).toBe(false);
    });

    it('never lets anyone contact themselves or a pupil group, nor a pupil group contact', () => {
        expect(canContactUser(viewer, viewer, SchoolRelation.SAME)).toBe(false);
        const pupil = { id: 5, accountType: 'pupils_group', allowedToContact: 'everybody' };
        expect(canContactUser(viewer, pupil, SchoolRelation.SAME)).toBe(false);
        expect(
            canContactUser(
                pupil,
                teacher(2, school(10), { allowedToContact: 'everybody' }),
                SchoolRelation.SAME
            )
        ).toBe(false);
    });
});

describe('stripForeignUserFields', () => {
    const viewer = teacher(1, school(10));

    const row = (overrides = {}) => ({
        id: 2,
        documentId: 'user-2',
        username: 'birte',
        email: 'birte@example.org',
        firstname: 'Birte',
        accountType: 'teacher',
        provider: 'local',
        confirmed: true,
        blocked: false,
        hasSeenWelcome: true,
        allowedToContact: 'school',
        profileVisibility: 'school',
        schoolEditRights: 'admin',
        ...overrides
    });

    it('keeps email and school rights for a contactable colleague and flags it', () => {
        const stripped = stripForeignUserFields(row(), viewer, SchoolRelation.SAME);

        expect(stripped).toEqual({
            id: 2,
            documentId: 'user-2',
            username: 'birte',
            email: 'birte@example.org',
            firstname: 'Birte',
            accountType: 'teacher',
            schoolEditRights: 'admin',
            canContact: true
        });
    });

    it('drops email and school rights for a non-contactable user of another school', () => {
        const stripped = stripForeignUserFields(
            row({ profileVisibility: 'everybody' }),
            viewer,
            SchoolRelation.NONE
        );

        expect(stripped.canContact).toBe(false);
        expect(stripped).not.toHaveProperty('email');
        expect(stripped).not.toHaveProperty('schoolEditRights');
        expect(stripped).not.toHaveProperty('allowedToContact');
        expect(stripped).not.toHaveProperty('profileVisibility');
        expect(stripped).not.toHaveProperty('provider');
        expect(stripped).not.toHaveProperty('confirmed');
        expect(stripped).not.toHaveProperty('blocked');
        expect(stripped).not.toHaveProperty('hasSeenWelcome');
    });

    it('keeps the email of a contactable tandem teacher but not their school rights', () => {
        const stripped = stripForeignUserFields(
            row({ allowedToContact: 'school_and_tandem' }),
            viewer,
            SchoolRelation.TANDEM
        );

        expect(stripped.email).toBe('birte@example.org');
        expect(stripped).not.toHaveProperty('schoolEditRights');
    });

    // `mapUser` derives the account type from `accountType`; group-account management needs the
    // school.
    it('reduces a pupil group to id, username, account type and school', () => {
        const stripped = stripForeignUserFields(
            row({ accountType: 'pupils_group', school: { id: 10 } }),
            viewer,
            SchoolRelation.SAME
        );

        expect(stripped).toEqual({
            id: 2,
            documentId: 'user-2',
            username: 'birte',
            accountType: 'pupils_group',
            school: { id: 10 }
        });
    });

    it('leaves the viewer’s own row alone', () => {
        const own = row({ id: 1 });
        expect(stripForeignUserFields(own, viewer, SchoolRelation.SAME)).toBe(own);
    });
});
