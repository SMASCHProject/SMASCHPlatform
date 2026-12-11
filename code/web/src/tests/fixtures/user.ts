import { AccountType, PrivacyLevel, SchoolEditRights, User } from '../../types/User';

/**
 * Domain user fixture -- the mapped `User` a hook, component or permission helper consumes.
 * Defaults to a teacher with plain member rights, visible and contactable by everybody, and no
 * school; a test that exercises school or tandem logic passes the school it needs. The optional
 * profile fields (`firstname`, `lastname`, `spokenLanguages`, ...) are filled so components that
 * render a name or a profile list have something to show.
 */
const teacher = (overrides: Partial<User> = {}): User =>
    ({
        id: 1,
        documentId: 'u-1',
        type: AccountType.Teacher,
        email: 'a@example.de',
        username: 'a',
        firstname: 'Alex',
        lastname: 'Beispiel',
        schoolEditRights: SchoolEditRights.Member,
        profileVisibility: PrivacyLevel.Everybody,
        allowedToContact: PrivacyLevel.Everybody,
        spokenLanguages: [],
        subjects: [],
        hasSeenWelcome: true,
        ...overrides
    }) as unknown as User;

/** A pupils' group account -- same defaults as `teacher`, only the account type differs. */
const pupil = (overrides: Partial<User> = {}): User =>
    teacher({ type: AccountType.Pupils, ...overrides } as Partial<User>);

/** A platform admin -- same defaults as `teacher`, only the account type differs. */
const admin = (overrides: Partial<User> = {}): User =>
    teacher({ type: AccountType.Admin, ...overrides } as Partial<User>);

export { admin, pupil, teacher };
