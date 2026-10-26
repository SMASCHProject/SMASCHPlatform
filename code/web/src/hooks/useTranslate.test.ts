import { act, renderHook, waitFor } from '@testing-library/react';
import { DeepLLanguageCode } from '../types/Language/domain/supportedDeepLLanguage';
import { UserGeneratedContent } from '../types/UserGeneratedContent/domain/userGeneratedContent';
import { translateText } from '../utils/translate';
import { useTranslateText, useTranslateTexts } from './useTranslate';

jest.mock('../utils/translate', () => ({ translateText: jest.fn() }));

const translateTextMock = translateText as jest.Mock;

const content = (text: string, lang?: DeepLLanguageCode): UserGeneratedContent => ({ text, lang });

beforeEach(() => {
    translateTextMock.mockReset();
});

describe('useTranslateText', () => {
    it('returns undefined when there is no text', () => {
        const { result } = renderHook(() => useTranslateText(undefined, 'EN'));

        expect(result.current.translatedText).toBeUndefined();
    });

    it('returns the text unchanged when it is already in the target language', () => {
        const { result } = renderHook(() =>
            useTranslateText(content('Hello', DeepLLanguageCode.EN), 'EN')
        );

        expect(result.current.translatedText).toBe('Hello');
        expect(translateTextMock).not.toHaveBeenCalled();
    });

    it('translates on request and clears the error', async () => {
        translateTextMock.mockResolvedValue({ translatedText: 'Hallo' });

        const { result } = renderHook(() =>
            useTranslateText(content('Hello', DeepLLanguageCode.EN), 'DE')
        );

        act(() => result.current.setShouldTranslate(true));

        await waitFor(() => expect(result.current.translatedText).toBe('Hallo'));
        expect(result.current.translationError).toBe(false);
        expect(translateTextMock).toHaveBeenCalledWith('Hello', 'DE');
    });

    it('keeps the original text and flags the error when translation fails', async () => {
        translateTextMock.mockResolvedValue({ translatedText: undefined, error: 'boom' });

        const { result } = renderHook(() =>
            useTranslateText(content('Hello', DeepLLanguageCode.EN), 'DE')
        );

        act(() => result.current.setShouldTranslate(true));

        await waitFor(() => expect(result.current.translationError).toBe(true));
        expect(result.current.translatedText).toBe('Hello');
    });

    // The bug: useState(text) captured only the first content, so a later change was invisible
    // whenever no translation had been requested and the text was not already in the target
    // language.
    it('reflects a content change even when no translation was requested', () => {
        const { result, rerender } = renderHook(({ c }) => useTranslateText(c, 'EN'), {
            initialProps: { c: content('Hallo', DeepLLanguageCode.DE) }
        });

        expect(result.current.translatedText).toBe('Hallo');

        rerender({ c: content('Servus', DeepLLanguageCode.DE) });

        expect(result.current.translatedText).toBe('Servus');
    });

    it('ignores a stale translation that resolves after the target language changed', async () => {
        let resolveStale!: (value: { translatedText: string }) => void;
        translateTextMock
            .mockImplementationOnce(
                () => new Promise<{ translatedText: string }>((res) => (resolveStale = res))
            )
            .mockResolvedValue({ translatedText: 'FR-translation' });

        const { result, rerender } = renderHook(
            ({ target }) => useTranslateText(content('Hello', DeepLLanguageCode.EN), target),
            { initialProps: { target: 'DE' } }
        );

        act(() => result.current.setShouldTranslate(true));
        rerender({ target: 'FR' });

        await waitFor(() => expect(result.current.translatedText).toBe('FR-translation'));

        await act(async () => {
            resolveStale({ translatedText: 'DE-translation' });
        });

        expect(result.current.translatedText).toBe('FR-translation');
    });

    it('reverts to the original text when translation is switched off again', async () => {
        translateTextMock.mockResolvedValue({ translatedText: 'Hallo' });

        const { result } = renderHook(() =>
            useTranslateText(content('Hello', DeepLLanguageCode.EN), 'DE')
        );

        act(() => result.current.setShouldTranslate(true));
        await waitFor(() => expect(result.current.translatedText).toBe('Hallo'));

        act(() => result.current.setShouldTranslate(false));
        expect(result.current.translatedText).toBe('Hello');
    });
});

describe('useTranslateTexts', () => {
    it('reflects a content change even when no translation was requested', () => {
        const { result, rerender } = renderHook(({ contents }) => useTranslateTexts(contents, 'EN'), {
            initialProps: { contents: [content('Hallo', DeepLLanguageCode.DE)] }
        });

        expect(result.current.translatedTexts).toEqual(['Hallo']);

        rerender({ contents: [content('Servus', DeepLLanguageCode.DE)] });

        expect(result.current.translatedTexts).toEqual(['Servus']);
    });

    it('does not translate an item that is already in the target language', async () => {
        translateTextMock.mockResolvedValue({ translatedText: 'TRANSLATED' });

        const { result } = renderHook(() =>
            useTranslateTexts([content('Bonjour', DeepLLanguageCode.EN), content('Hola', DeepLLanguageCode.ES)], 'EN')
        );

        act(() => result.current.setShouldTranslate(true));

        await waitFor(() =>
            expect(result.current.translatedTexts).toEqual(['Bonjour', 'TRANSLATED'])
        );
        expect(translateTextMock).toHaveBeenCalledTimes(1);
        expect(translateTextMock).toHaveBeenCalledWith('Hola', 'EN');
    });

    it('translates every item that needs it and falls back to the original on a per-item failure', async () => {
        translateTextMock
            .mockResolvedValueOnce({ translatedText: 'A-translation' })
            .mockResolvedValueOnce({ translatedText: undefined, error: 'boom' });

        const { result } = renderHook(() =>
            useTranslateTexts([content('A', DeepLLanguageCode.DE), content('B', DeepLLanguageCode.DE)], 'EN')
        );

        act(() => result.current.setShouldTranslate(true));

        await waitFor(() => expect(result.current.translationError).toBe(true));
        expect(result.current.translatedTexts).toEqual(['A-translation', 'B']);
    });
});
