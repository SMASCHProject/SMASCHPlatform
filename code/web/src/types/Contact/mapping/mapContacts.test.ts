import { rContact } from '../../../tests';
import { mapContacts } from './mapContacts';

/*
mapContacts feeds the public contacts page -- pins the website null -> undefined fallback and the
absent/empty-list handling (a fetch failure or an empty CMS collection must render as [], not throw).
*/

describe('mapContacts', () => {
    it('maps every field', () => {
        const mapped = mapContacts([rContact({ website: 'https://example.com' })]);

        expect(mapped[0]).toEqual({
            id: 1,
            documentId: 'contact-1',
            firstname: 'Emil',
            lastname: 'Beispiel',
            email: 'emil@example.com',
            city: 'Beispielstadt',
            country: 'Deutschland',
            website: 'https://example.com'
        });
    });

    it('falls back website to undefined when absent', () => {
        const mapped = mapContacts([rContact()]);

        expect(mapped[0].website).toBeUndefined();
    });

    it('maps an empty list to an empty one', () => {
        expect(mapContacts([])).toEqual([]);
    });

    it('maps an absent list to an empty one', () => {
        expect(mapContacts(undefined)).toEqual([]);
        expect(mapContacts(null)).toEqual([]);
    });
});
