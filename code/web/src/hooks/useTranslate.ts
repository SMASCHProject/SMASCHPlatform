import { useEffect, useState } from 'react';
import { getLogger } from '../logger/logger';
import { UserGeneratedContent } from '../types/UserGeneratedContent';
import { translateText } from '../utils/translate';

const logger = getLogger('useTranslate');

const useTranslateText = (content: UserGeneratedContent | undefined, translateLang: string) => {
    const text = content?.text ?? '';
    const lang = content?.lang;
    const needsTranslation = !!text && lang !== translateLang;
    const cacheKey = `${text}::${translateLang}`;

    const [shouldTranslate, setShouldTranslate] = useState(false);
    const [translationError, setTranslationError] = useState(false);
    const [translation, setTranslation] = useState<{ key: string; value: string }>();

    useEffect(() => {
        if (!needsTranslation || !shouldTranslate) return;

        let cancelled = false;
        const run = async () => {
            const { translatedText: result, error } = await translateText(text, translateLang);
            if (cancelled) return;
            if (result) {
                setTranslation({ key: cacheKey, value: result });
                setTranslationError(false);
            } else {
                logger.error({ err: error }, 'Translation failed');
                setTranslationError(true);
            }
        };
        run();

        return () => {
            cancelled = true;
        };
    }, [needsTranslation, shouldTranslate, cacheKey, text, translateLang]);

    // A stored translation is only shown while it matches the current text and target language,
    // so a result arriving for a superseded input can never overwrite the display.
    const translatedText = !text
        ? undefined
        : needsTranslation && shouldTranslate && translation?.key === cacheKey
          ? translation.value
          : text;

    return { translatedText, setShouldTranslate, translationError, setTranslationError };
};

const useTranslateTexts = (
    contents: (UserGeneratedContent | undefined)[],
    translateLang: string
) => {
    const items = contents.map((content) => ({ text: content?.text ?? '', lang: content?.lang }));
    const originalTexts = items.map((item) => item.text);
    const needsTranslation = items.some((item) => !!item.text && item.lang !== translateLang);
    const cacheKey = `${JSON.stringify(items)}::${translateLang}`;

    const [shouldTranslate, setShouldTranslate] = useState(false);
    const [translationError, setTranslationError] = useState(false);
    const [translations, setTranslations] = useState<{ key: string; values: string[] }>();

    useEffect(() => {
        if (!needsTranslation || !shouldTranslate) return;

        let cancelled = false;
        const run = async () => {
            const results = await Promise.all(
                items.map((item) =>
                    item.text && item.lang !== translateLang
                        ? translateText(item.text, translateLang)
                        : null
                )
            );
            if (cancelled) return;

            setTranslationError(results.some((result) => result && !result.translatedText));
            setTranslations({
                key: cacheKey,
                values: results.map((result, index) =>
                    result?.translatedText ? result.translatedText : originalTexts[index]
                )
            });
        };
        run();

        return () => {
            cancelled = true;
        };
        // items/originalTexts are rebuilt every render; cacheKey is their stable serialisation.
    }, [needsTranslation, shouldTranslate, cacheKey, translateLang]);

    const translatedTexts =
        needsTranslation && shouldTranslate && translations?.key === cacheKey
            ? translations.values
            : originalTexts;

    return { translatedTexts, setShouldTranslate, translationError, setTranslationError };
};

export { useTranslateText, useTranslateTexts };
