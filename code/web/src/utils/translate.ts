'use server';

import { franc } from 'franc-min';
import { getCurrentUserToken } from '../auth/authSession';
import { getLogger } from '../logger/logger';
import { mapFrancToDeepL } from '../types/Language';
import { DeepLLanguageCode } from '../types/Language/domain/supportedDeepLLanguage';
import { UserGeneratedContent } from '../types/UserGeneratedContent/domain/userGeneratedContent';
import { RUserGeneratedContent } from '../types/UserGeneratedContent/remote/userGeneratedContent';

const logger = getLogger('translate');

const DEEPL_API_URL_TRANSLATE = process.env.DEEPL_API_URL_TRANSLATE as string;
const DEEPL_API_URL_LANGUAGES = process.env.DEEPL_API_URL_LANGUAGES as string;
const API_KEY = process.env.DEEPL_API_KEY as string;

interface TranslationResponse {
    translations: { text: string }[];
}

interface DeeplLanguage {
    language: string;
    name: string;
}

export interface TranslatedLanguage {
    code: string;
    name: string;
}

const requireSession = async () => {
    if (!(await getCurrentUserToken())) throw new Error('Not authenticated');
};

export async function translateText(
    text: string,
    targetLanguage: string
): Promise<{ translatedText?: string; error?: string }> {
    try {
        await requireSession();
        if (!API_KEY) throw new Error('DEEPL_API_KEY is not defined in environment variables.');

        const response = await fetch(DEEPL_API_URL_TRANSLATE, {
            method: 'POST',
            headers: {
                Authorization: `DeepL-Auth-Key ${API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: [text],
                target_lang: targetLanguage
            })
        });

        if (!response.ok) {
            logger.warn({ status: response.status }, 'DeepL translate request not ok');
            throw new Error(`Error: ${response.status}`);
        }

        const data: TranslationResponse = await response.json();
        return { translatedText: data.translations[0].text };
    } catch (error) {
        logger.error({ err: error }, 'Could not translate text');
        return { translatedText: undefined, error: (error as Error).message };
    }
}

const languageCache: Record<string, TranslatedLanguage[]> = {};

export async function fetchAndTranslateLanguages(
    targetLang: string = 'DE'
): Promise<{ translatedLanguages: TranslatedLanguage[]; error?: string }> {
    try {
        await requireSession();
        if (!API_KEY) throw new Error('DEEPL_API_KEY is not defined in environment variables.');

        // 1. Check if cached
        if (languageCache[targetLang]) {
            return { translatedLanguages: languageCache[targetLang] };
        }

        // 2. Fetch all languages from DeepL
        const langRes = await fetch(`${DEEPL_API_URL_LANGUAGES}?type=target`, {
            headers: {
                Authorization: `DeepL-Auth-Key ${API_KEY}`
            }
        });
        if (!langRes.ok) {
            const errorText = await langRes.text();
            logger.error({ status: langRes.status, errorText }, 'Could not fetch DeepL languages');
            throw new Error(`DeepL API error: ${langRes.status} - ${errorText}`);
        }

        const langList: DeeplLanguage[] = await langRes.json();
        const namesToTranslate = langList.map((lang) => lang.name);

        // 3. Translate language names
        const translateRes = await fetch(DEEPL_API_URL_TRANSLATE, {
            method: 'POST',
            headers: {
                Authorization: `DeepL-Auth-Key ${API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: namesToTranslate,
                target_lang: targetLang
            })
        });

        if (!translateRes.ok) {
            const errText = await translateRes.text();
            throw new Error(
                `Failed to translate language names: ${translateRes.status} ${translateRes.statusText} - ${errText}`
            );
        }

        const translatedJson = await translateRes.json();

        if (!Array.isArray(translatedJson.translations))
            throw new Error('Unexpected translation response format.');

        const translatedNames: string[] = translatedJson.translations.map((t: any) => t.text);

        // 4. Map language codes and translated names
        const result = langList.map((lang, idx) => ({
            code: lang.language,
            name: translatedNames[idx]
        }));

        // 5. Cache result
        languageCache[targetLang] = result;

        return { translatedLanguages: result };
    } catch (error) {
        logger.error({ err: error }, 'Could not fetch and translate languages');
        return { translatedLanguages: [], error: (error as Error).message };
    }
}

export const setLanguageForUGC = async (
    input: UserGeneratedContent
): Promise<RUserGeneratedContent> => {
    if (!input || !input.text) {
        return { text: '' };
    }
    try {
        if (input.text.trim().length < 10)
            return {
                text: input.text,
                lang: undefined
            };

        // typing
        const francCode = await franc(input.text);

        if (francCode === 'und')
            return {
                text: input.text,
                lang: undefined
            };

        const lang = mapFrancToDeepL(francCode);

        return {
            text: input.text,
            lang
        };
    } catch (error) {
        logger.error({ err: error }, 'Could not set language for UGC');
        return {
            text: input.text,
            lang: undefined
        };
    }
};

export const getLanguageOfUGC = async (text: string): Promise<DeepLLanguageCode | undefined> => {
    if (!text) return undefined;

    try {
        if (text.trim().length < 10) return undefined;

        const francCode = await franc(text);

        if (francCode === 'und') return undefined;

        const lang = mapFrancToDeepL(francCode);

        return lang;
    } catch (error) {
        logger.error({ err: error }, 'Could not find language for UGC');
        return undefined;
    }
};
