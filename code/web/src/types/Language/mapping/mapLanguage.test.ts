import { DeepLLanguageCode } from '../domain/supportedDeepLLanguage';
import { RLanguage } from '../remote/language';
import { mapFrancToDeepL, mapLanguage, mapLanguages } from './mapLanguage';
import { rLanguage } from '../../../tests';

describe('mapLanguage', () => {
    it('drops the Strapi timestamps and keeps the localizations', () => {
        const mapped = mapLanguage(
            rLanguage({
                createdAt: '2026-01-01T00:00:00.000Z',
                localizations: [rLanguage({ id: 2, name: 'German', locale: 'en' })]
            } as Partial<RLanguage>)
        );

        expect(mapped).toEqual({
            id: 1,
            documentId: 'lang-1',
            locale: 'de',
            name: 'Deutsch',
            localizations: [
                { id: 2, documentId: 'lang-1', locale: 'en', name: 'German', localizations: [] }
            ]
        });
    });
});

describe('mapLanguages', () => {
    it('maps an absent list to an empty one', () => {
        expect(mapLanguages()).toEqual([]);
    });
});

/*
franc-min detects the language of user generated content, DeepL translates it -- the codes differ,
so this table is the joint. A missing entry means the text is stored without a language and never
gets translated, which is why the two known gaps below are pinned.
*/
describe('mapFrancToDeepL', () => {
    it.each([
        ['deu', DeepLLanguageCode.DE],
        ['eng', DeepLLanguageCode.EN],
        ['pol', DeepLLanguageCode.PL]
    ])('maps %s to the DeepL code', (francCode, expected) => {
        expect(mapFrancToDeepL(francCode)).toBe(expected);
    });

    // franc-min reports Mandarin as `cmn`; an entry under `zho` would never be hit.
    it('maps Mandarin from cmn, not zho', () => {
        expect(mapFrancToDeepL('cmn')).toBe(DeepLLanguageCode.ZH);
        expect(mapFrancToDeepL('zho')).toBeUndefined();
    });

    // franc-min cannot detect Hebrew and answers `und`, so there is deliberately no `heb` entry.
    it('has no entry for Hebrew', () => {
        expect(mapFrancToDeepL('heb')).toBeUndefined();
    });

    it('answers an undetected language with undefined', () => {
        expect(mapFrancToDeepL('und')).toBeUndefined();
    });
});
