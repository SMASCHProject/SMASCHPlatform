import {
    makeStrapiRelation,
    makeStrapiRelations,
    makeStrapiUserRelation,
    makeLocalizedStrapiRelations
} from './mapping';

/*
Locks down the Strapi relation payload shape these form-to-payload mappers produce
(`{ set: [...] }`), the numeric-id-to-string coercion Strapi's REST API expects for
non-user relations, that the user relation variant keeps ids numeric, and the
localization-flattening in `makeLocalizedStrapiRelations` (an entity plus its
localizations collapse into one flat id list under a single `set`).
*/

describe('makeStrapiRelation', () => {
    it('wraps a single entity id as a one-item set, coerced to string', () => {
        expect(makeStrapiRelation({ id: 5 })).toEqual({ set: ['5'] });
    });

    it('passes a string id through unchanged', () => {
        expect(makeStrapiRelation({ id: 'abc' })).toEqual({ set: ['abc'] });
    });

    it('sets an empty relation when no data is given (clears the relation)', () => {
        expect(makeStrapiRelation(undefined)).toEqual({ set: [] });
    });
});

describe('makeStrapiUserRelation', () => {
    it('wraps a single user id as a one-item set, kept numeric', () => {
        expect(makeStrapiUserRelation({ id: 5 })).toEqual({ set: [5] });
    });

    it('sets an empty relation when no data is given', () => {
        expect(makeStrapiUserRelation(undefined)).toEqual({ set: [] });
    });
});

describe('makeStrapiRelations', () => {
    it('maps entities to their string ids', () => {
        expect(makeStrapiRelations([{ id: 'a' }, { id: 'b' }])).toEqual({ set: ['a', 'b'] });
    });

    it('coerces numeric ids to strings', () => {
        expect(makeStrapiRelations([{ id: 1 }, { id: 2 }])).toEqual({ set: ['1', '2'] });
    });

    it('sets an empty relation for an empty array (clears the relation)', () => {
        expect(makeStrapiRelations([])).toEqual({ set: [] });
    });

    it('sets an empty relation when no data is given', () => {
        expect(makeStrapiRelations(undefined)).toEqual({ set: [] });
    });
});

// Localized<T> is self-referential (localizations: T[]), so a plain object literal can't
// satisfy the generic constraint without repeating the shape at every nesting level. A named
// recursive type sidesteps that.
type LocalizedEntity = { id: number; locale: 'de' | 'en'; localizations?: LocalizedEntity[] };

describe('makeLocalizedStrapiRelations', () => {
    it('flattens an entity and its localizations into one flat id list', () => {
        const data: LocalizedEntity[] = [
            {
                id: 1,
                locale: 'de',
                localizations: [
                    { id: 2, locale: 'en' },
                    { id: 3, locale: 'en' }
                ]
            }
        ];

        expect(makeLocalizedStrapiRelations(data)).toEqual({ set: ['1', '2', '3'] });
    });

    it('flattens across multiple entities in source order', () => {
        const data: LocalizedEntity[] = [
            { id: 1, locale: 'de', localizations: [{ id: 2, locale: 'en' }] },
            { id: 10, locale: 'de', localizations: [{ id: 20, locale: 'en' }] }
        ];

        expect(makeLocalizedStrapiRelations(data)).toEqual({ set: ['1', '2', '10', '20'] });
    });

    it('falls back to just the entity id when localizations is absent', () => {
        const data: LocalizedEntity[] = [{ id: 1, locale: 'de' }];

        expect(makeLocalizedStrapiRelations(data)).toEqual({
            set: ['1']
        });
    });

    it('sets an empty relation for an empty array (clears the relation)', () => {
        expect(makeLocalizedStrapiRelations([])).toEqual({ set: [] });
    });

    it('sets an empty relation when no data is given', () => {
        expect(makeLocalizedStrapiRelations(undefined)).toEqual({ set: [] });
    });
});
