import { DeepLLanguageCode } from '../../Language/domain/supportedDeepLLanguage';

export interface RUserGeneratedContent {
    id?: number;
    text: string;
    lang?: DeepLLanguageCode;
}
