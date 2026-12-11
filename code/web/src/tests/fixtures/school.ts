import { School } from '../../types/School';
import { PrivacyLevel } from '../../types/User';

/**
 * Domain school fixture -- the mapped `School` a component or permission helper consumes. All
 * relation lists are present but empty, so a test opts into members or tandem schools explicitly.
 */
const school = (overrides: Partial<School> = {}): School =>
    ({
        id: 1,
        documentId: 'school-1',
        name: 'Schule 1',
        city: 'Beispielstadt',
        country: 'DE',
        profileVisibility: PrivacyLevel.School,
        galleryImages: [],
        interests: [],
        members: [],
        spokenLanguages: [],
        tandemSchools: [],
        ...overrides
    }) as unknown as School;

export { school };
