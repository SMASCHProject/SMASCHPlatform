import { FaqCategory } from '../domain/faq';
import { RFaq } from '../remote/faq';
import { mapFaq, mapFaqs } from './mapFaqs';
import { rFaq } from '../../../tests';

describe('mapFaq', () => {
    // An entry without a category would otherwise fall out of every filter in the service screen.
    it.each([
        ['null', null],
        ['an empty string', '']
    ])('defaults a category of %s to platform', (_case, category) => {
        expect(mapFaq(rFaq({ category } as Partial<RFaq>)).category).toBe(FaqCategory.Platform);
    });

    it('maps the localizations recursively', () => {
        const mapped = mapFaq(
            rFaq({ localizations: [rFaq({ id: 2, locale: 'en', title: 'How do I log in?' })] })
        );

        expect(mapped.localizations?.map(({ locale }) => locale)).toEqual(['en']);
    });
});

describe('mapFaqs', () => {
    it.each([
        ['undefined', undefined],
        ['null', null]
    ])('maps %s to an empty list', (_case, value) => {
        expect(mapFaqs(value)).toEqual([]);
    });
});
