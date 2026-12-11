import { DeepLLanguageCode } from '../../Language/domain/supportedDeepLLanguage';

export interface UserGeneratedContent {
    text?: string;
    lang?: DeepLLanguageCode;
}
