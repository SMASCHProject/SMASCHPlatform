import { getLocalizedEntities, getLocalizedName, getLocalizedNames } from './localization';

type TestEntity = {
    documentId: string;
    name: string;
    locale: 'de' | 'en' | 'pl';
    localizations?: TestEntity[];
};

const entity = (
    documentId: string,
    locale: TestEntity['locale'],
    name: string,
    localizations: TestEntity[] = []
): TestEntity => ({ documentId, locale, name, localizations });

describe('getLocalizedName', () => {
    it('returns the base name when the entity already is in the requested locale', () => {
        expect(getLocalizedName(entity('d1', 'de', 'Physik'), 'de')).toBe('Physik');
    });

    it('returns the matching localization when the requested locale differs', () => {
        const subject = entity('d1', 'de', 'Physik', [
            entity('d1', 'en', 'Physics'),
            entity('d1', 'pl', 'Fizyka')
        ]);

        expect(getLocalizedName(subject, 'pl')).toBe('Fizyka');
        expect(getLocalizedName(subject, 'en')).toBe('Physics');
    });

    it('falls back to the base name when no matching localization exists', () => {
        expect(
            getLocalizedName(entity('d1', 'de', 'Physik', [entity('d1', 'en', 'Physics')]), 'pl')
        ).toBe('Physik');
    });

    it('falls back to the base name when localizations are not populated', () => {
        expect(getLocalizedName(entity('d1', 'de', 'Physik'), 'pl')).toBe('Physik');
    });
});

describe('getLocalizedNames', () => {
    // A user's relation links every locale variant of the same document as its own row.
    const linkedVariants = [
        entity('physics', 'de', 'Physik'),
        entity('physics', 'en', 'Physics'),
        entity('physics', 'pl', 'Fizyka'),
        entity('maths', 'de', 'Mathematik'),
        entity('maths', 'en', 'Mathematics'),
        entity('maths', 'pl', 'Matematyka')
    ];

    it('returns one name per document in the requested locale', () => {
        expect(getLocalizedNames(linkedVariants, 'pl')).toEqual(['Fizyka', 'Matematyka']);
        expect(getLocalizedNames(linkedVariants, 'en')).toEqual(['Physics', 'Mathematics']);
        expect(getLocalizedNames(linkedVariants, 'de')).toEqual(['Physik', 'Mathematik']);
    });

    it('resolves via a linked variant localization when the locale is not linked as its own row', () => {
        // Older selections link only de+en rows; the Polish name lives in the de row's localizations.
        const polishOnlyInLocalizations = [
            entity('art', 'de', 'Kunst', [entity('art', 'pl', 'Sztuka')]),
            entity('art', 'en', 'Art')
        ];

        expect(getLocalizedNames(polishOnlyInLocalizations, 'pl')).toEqual(['Sztuka']);
    });

    it('falls back to the German name when the locale is neither linked nor in localizations', () => {
        const missingPolish = [entity('art', 'de', 'Kunst'), entity('art', 'en', 'Art')];

        expect(getLocalizedNames(missingPolish, 'pl')).toEqual(['Kunst']);
    });

    it('resolves via a linked variant even when the base document is another locale', () => {
        const noGerman = [entity('art', 'en', 'Art'), entity('art', 'pl', 'Sztuka')];

        expect(getLocalizedNames(noGerman, 'pl')).toEqual(['Sztuka']);
    });

    it('maps an empty list to an empty list', () => {
        expect(getLocalizedNames([], 'pl')).toEqual([]);
    });
});

describe('getLocalizedEntities', () => {
    const linkedVariants = [
        entity('physics', 'de', 'Physik'),
        entity('physics', 'en', 'Physics'),
        entity('physics', 'pl', 'Fizyka'),
        entity('maths', 'de', 'Mathematik'),
        entity('maths', 'en', 'Mathematics')
    ];

    it('returns one representative per document, deduping the linked locale variants', () => {
        const result = getLocalizedEntities(linkedVariants, 'pl');

        expect(result.map((e) => e.documentId)).toEqual(['physics', 'maths']);
    });

    it('resolves each representative name to the requested locale', () => {
        const result = getLocalizedEntities(linkedVariants, 'pl');

        expect(result.map((e) => e.name)).toEqual(['Fizyka', 'Mathematik']);
    });

    it('resolves via a linked variant localization when the locale is not linked as its own row', () => {
        const polishOnlyInLocalizations = [
            entity('art', 'de', 'Kunst', [entity('art', 'pl', 'Sztuka')]),
            entity('art', 'en', 'Art')
        ];

        expect(getLocalizedEntities(polishOnlyInLocalizations, 'pl')[0].name).toBe('Sztuka');
    });

    it('falls back to the default-locale name when the locale is neither linked nor in localizations', () => {
        const missingPolish = [entity('art', 'de', 'Kunst'), entity('art', 'en', 'Art')];

        expect(getLocalizedEntities(missingPolish, 'pl')[0].name).toBe('Kunst');
    });

    it('maps an empty list to an empty list', () => {
        expect(getLocalizedEntities([], 'pl')).toEqual([]);
    });
});
