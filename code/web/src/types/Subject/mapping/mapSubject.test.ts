import { mockLogger, rSubject } from '../../../tests';
import { mapSubject, mapSubjects } from './mapSubject';

describe('mapSubject', () => {
    it('maps a subject with its localizations', () => {
        const mapped = mapSubject(
            rSubject({
                localizations: [
                    rSubject({ id: 2, name: 'Maths', locale: 'en' }),
                    rSubject({ id: 3, name: 'Matematyka', locale: 'pl' })
                ]
            })
        );

        expect(mapped).toMatchObject({ id: 1, name: 'Mathematik', locale: 'de' });
        expect(mapped?.localizations?.map(({ name }) => name)).toEqual(['Maths', 'Matematyka']);
    });

    it('returns undefined for an absent subject', () => {
        expect(mapSubject()).toBeUndefined();
    });

    /*
    A subject without a category cannot be sorted into the profile form, so it is dropped -- one
    item in a collection, per the mapping rule in docs/de/10-entwicklung/architektur.md.
    */
    it('drops a subject without a category', () => {
        expect(mapSubject(rSubject({ category: undefined }))).toBeUndefined();
        // // The id is necessary to follow up in production
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ subjectId: 'subject-1' }),
            expect.any(String)
        );
    });

    it('leaves the dropped subject out of the list', () => {
        const mapped = mapSubjects([rSubject(), rSubject({ id: 2, category: undefined })]);

        expect(mapped).toHaveLength(1);
    });
});

describe('mapSubjects', () => {
    it('maps an absent list to an empty one', () => {
        expect(mapSubjects()).toEqual([]);
    });
});
