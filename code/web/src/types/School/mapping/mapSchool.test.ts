import { mockLogger } from '../../../tests';
import { rFile, rSchool } from '../../../tests/fixtures';
import { RSchool } from '../remote/school';
import { mapSchool, mapSchools } from './mapSchool';

describe('mapSchool', () => {
    it('turns absent optional fields into undefined and absent relations into empty lists', () => {
        const mapped = mapSchool(rSchool());

        expect(mapped).toMatchObject({
            id: 1,
            documentId: 'school-1',
            name: 'Gesamtschule Kiel',
            pupilMinAge: undefined,
            pupilMaxAge: undefined,
            website: undefined,
            vision: undefined,
            motivation: undefined
        });
        expect(mapped.members).toEqual([]);
        expect(mapped.spokenLanguages).toEqual([]);
        expect(mapped.galleryImages).toEqual([]);
        expect(mapped.tandemSchools).toEqual([]);
        expect(mapped.interests).toEqual([]);
    });

    // A school without a privacy level would be rendered as if it were public.
    it('refuses a school without a privacy level and names it', () => {
        expect(() => mapSchool(rSchool({ profileVisibility: undefined }))).toThrow(
            'Gesamtschule Kiel'
        );
    });

    /*
    `interests` arrives as one comma-separated string in a single user-generated-content field and
    is split here -- the only place that knows about that encoding.
    */
    it('splits the interests string and trims the parts', () => {
        const mapped = mapSchool(
            rSchool({
                interests: {
                    text: 'Musik, Sport ,Kunst',
                    lang: 'de'
                } as unknown as RSchool['interests']
            })
        );

        expect(mapped.interests).toEqual([
            { text: 'Musik', lang: 'de' },
            { text: 'Sport', lang: 'de' },
            { text: 'Kunst', lang: 'de' }
        ]);
    });

    it('keeps an image as section media', () => {
        const mapped = mapSchool(
            rSchool({ visionMedia: rFile({ mime: 'image/png', name: 'example.png' }) })
        );

        expect(mapped.visionMedia).toMatchObject({ name: 'example.png' });
    });

    // The field accepts any upload, the section can only show images and videos.
    it('drops a document that was uploaded as section media', () => {
        const mapped = mapSchool(rSchool({ visionMedia: rFile({ mime: 'application/pdf' }) }));

        expect(mapped.visionMedia).toBeUndefined();
    });

    // A tandem school is an element of a collection: a broken one is dropped, it must not take
    // down the page of the school that references it (see the mapping rule in
    // docs/de/10-entwicklung/architektur.md).
    it('drops a broken tandem school and still maps the school holding it', () => {
        const brokenTandem = rSchool({
            id: 2,
            documentId: 'school-2',
            name: 'Tandemschule Rostock',
            profileVisibility: undefined
        });

        const mapped = mapSchool(rSchool({ tandemSchools: [brokenTandem] }));

        expect(mapped.documentId).toBe('school-1');
        expect(mapped.tandemSchools).toEqual([]);
    });
});

describe('mapSchools', () => {
    it('maps an absent list to an empty one', () => {
        expect(mapSchools()).toEqual([]);
    });

    it('maps every school it is given', () => {
        expect(mapSchools([rSchool(), rSchool({ id: 2, documentId: 'school-2' })])).toHaveLength(2);
    });

    it('drops and logs a school it cannot map, keeping the others', () => {
        const broken = rSchool({ id: 2, documentId: 'school-2', profileVisibility: undefined });

        const mapped = mapSchools([rSchool(), broken]);

        expect(mapped.map((school) => school.documentId)).toEqual(['school-1']);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ schoolId: 'school-2' }),
            expect.any(String)
        );
    });
});
