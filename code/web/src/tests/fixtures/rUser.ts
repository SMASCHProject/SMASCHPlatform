import { RProtopractice } from '../../types/Protopractice/remote/protopractice';
import { PrivacyLevel, Pronouns, RUser } from '../../types/User';

/**
 * Remote user fixture (the full `RUser` a `mapUser` case consumes). Every enum-valued field arrives
 * from the CMS through an unchecked cast, so the defaults use the raw wire strings (`'teacher'`,
 * `'editor'`) the mappers narrow.
 */
const rUser = (overrides: Partial<RUser> = {}): RUser =>
    ({
        id: 7,
        documentId: 'doc-7',
        email: 'alex.beispiel@example.org',
        username: 'alex',
        accountType: 'teacher',
        firstname: 'Alex',
        lastname: 'Beispiel',
        pronouns: Pronouns.She,
        job: null,
        additionalRole: null,
        interests: null,
        profileVisibility: PrivacyLevel.School,
        allowedToContact: PrivacyLevel.Everybody,
        schoolEditRights: 'editor',
        hasSeenWelcome: true,
        profilePicture: null,
        createdAt: '2026-01-02T10:00:00.000Z',
        updatedAt: '2026-01-03T10:00:00.000Z',
        publishedAt: null,
        ...overrides
    }) as RUser;

/**
 * A user as it arrives nested under a protopractice's `base.owners` -- a thinner shape than a
 * standalone `RUser` (no timestamps, job, or interests), cast to the relation type.
 */
const rOwner = (id = 7) =>
    ({
        id,
        documentId: `user-${id}`,
        email: 'alex.beispiel@example.org',
        username: 'alex',
        accountType: 'teacher',
        firstname: 'Alex',
        lastname: 'Beispiel',
        profileVisibility: PrivacyLevel.School,
        allowedToContact: PrivacyLevel.Everybody,
        schoolEditRights: 'editor',
        hasSeenWelcome: true,
        profilePicture: null
    }) as unknown as NonNullable<RProtopractice['base']>['owners'];

export { rOwner, rUser };
