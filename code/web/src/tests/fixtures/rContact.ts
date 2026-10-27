import { RContact } from '../../types/Contact/remote/contact';

/**
 * Remote contact fixture: a German contact person with no website.
 */
const rContact = (overrides: Partial<RContact> = {}): RContact =>
    ({
        id: 1,
        documentId: 'contact-1',
        firstname: 'Birte',
        lastname: 'Beispiel',
        email: 'birte@example.com',
        city: 'Beispielstadt',
        country: 'Deutschland',
        website: null,
        ...overrides
    }) as unknown as RContact;

export { rContact };
