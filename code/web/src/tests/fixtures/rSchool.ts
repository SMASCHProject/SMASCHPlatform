import { RSchool } from '../../types/School/remote/school';
import { PrivacyLevel } from '../../types/User';

/**
 * Remote school fixture: the scalar core a `mapSchool` case needs, with relations left absent so a
 * test opts into exactly the ones it exercises via overrides (`visionMedia`, `members`, ...).
 */
const rSchool = (overrides: Partial<RSchool> = {}): RSchool =>
    ({
        id: 1,
        documentId: 'school-1',
        name: 'Gesamtschule Beispielstadt',
        city: 'Beispielstadt',
        country: 'DE',
        pupilCount: 800,
        pupilMinAge: null,
        pupilMaxAge: null,
        website: null,
        profileVisibility: PrivacyLevel.School,
        ...overrides
    }) as RSchool;

export { rSchool };
