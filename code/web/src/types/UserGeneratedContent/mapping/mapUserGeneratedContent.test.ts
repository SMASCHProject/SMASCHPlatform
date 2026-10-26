import { DeepLLanguageCode } from '../../Language/domain/supportedDeepLLanguage';
import { RUserGeneratedContent } from '../remote/userGeneratedContent';
import { mapUserGeneratedContent } from './mapUserGeneratedContent';

/*
Reached from every building-block mapper that carries user-authored text (post board, post-it
board, reflection questions, meeting board) -- pins the mapper's explicit field selection: it
must carry text and lang through untouched (including when lang was never detected) and must
NOT let RUserGeneratedContent.id leak into the domain shape, which a naive spread would do
silently.
*/

const rContent = (overrides: Partial<RUserGeneratedContent> = {}) =>
    ({
        id: 5,
        text: 'Hallo Welt',
        lang: DeepLLanguageCode.DE,
        ...overrides
    }) as unknown as RUserGeneratedContent;

describe('mapUserGeneratedContent', () => {
    it('maps text and lang through', () => {
        expect(mapUserGeneratedContent(rContent())).toEqual({
            text: 'Hallo Welt',
            lang: DeepLLanguageCode.DE
        });
    });

    it('maps an undetected lang to undefined', () => {
        expect(mapUserGeneratedContent(rContent({ lang: undefined })).lang).toBeUndefined();
    });
});
