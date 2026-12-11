'use client';

import { MenuItem, Select, Stack } from '@mui/material';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import { getLogger } from '../../../../logger/logger';
import { Body1 } from '../../../../styles';
import { getCookieValue, setCookie } from '../../../../utils';
import { fetchAndTranslateLanguages, TranslatedLanguage } from '../../../../utils/translate';
import { ModalDialog } from '../../../modal-dialog/ModalDialog';

const logger = getLogger('translateOptions');

type Props = {
    isOpen: boolean;
    close: () => void;
};
const TranslateOptionsModal = ({ isOpen, close }: Props) => {
    const locale = useLocale();
    const [languages, setLanguages] = useState<TranslatedLanguage[]>([]);
    const [selectedLanguage, setSelectedLanguage] = useState<TranslatedLanguage>();
    const [unavailable, setUnavailable] = useState(false);
    const t = useTranslations('general');
    const labelId = useId();
    // The locale the list was loaded for. The modal is mounted on every page, also before login,
    // but the language list needs a session: load it only once the modal is opened.
    const loadedFor = useRef<string>(undefined);

    useEffect(() => {
        if (!isOpen || loadedFor.current === locale) return;
        if (typeof window !== 'undefined') {
            loadedFor.current = locale;
            const loadLanguages = async () => {
                try {
                    const deeplLang = locale.toUpperCase();
                    const { translatedLanguages, error } =
                        await fetchAndTranslateLanguages(deeplLang);
                    // No key (the OSS default) or an API failure comes back as an empty list or an
                    // error: show the unavailable notice instead of an empty, unusable selector.
                    const noTranslation = !!error || translatedLanguages.length === 0;
                    setUnavailable(noTranslation);
                    setLanguages(translatedLanguages);
                    if (error) logger.error({ err: error }, 'Could not fetch DeepL languages');

                    if (!noTranslation) {
                        const cookieValue = getCookieValue('translate_lang');
                        const fallback = { code: 'EN', name: 'English' };

                        const selected =
                            translatedLanguages.find(
                                (lang) => lang.code.toUpperCase() === (cookieValue || deeplLang)
                            ) || fallback;

                        setSelectedLanguage(selected);
                    }
                } catch (err) {
                    setUnavailable(true);
                    logger.error({ err }, 'Could not fetch languages');
                }
            };

            loadLanguages();
        }
    }, [isOpen, locale]);

    const handleSubmit = () => {
        if (unavailable) {
            close();
            return;
        }

        const cookieValue = getCookieValue('translate_lang');

        if (selectedLanguage && selectedLanguage.code !== cookieValue) {
            setCookie('translate_lang', selectedLanguage.code, 365);
            window.location.reload(); // if we don't refresh here, the rest of the app will not use the new language cookie
            return;
        }

        close();
    };

    return (
        <ModalDialog
            title={t('translate_options')}
            onClose={close}
            open={isOpen}
            onSubmit={handleSubmit}
        >
            <Stack gap={4} pb={4}>
                {unavailable ? (
                    <Body1>{t('translate_unavailable')}</Body1>
                ) : (
                    <>
                        {/* The visible instruction doubles as the select's label */}
                        <Body1 id={labelId}>{t('translate_content')}</Body1>
                        <Select
                            labelId={labelId}
                            id='translation-options-select'
                            value={selectedLanguage?.code ?? ''}
                            onChange={(e) =>
                                setSelectedLanguage(
                                    languages.find((l) => l.code === e.target.value)
                                )
                            }
                        >
                            {languages.map(({ code, name }) => (
                                <MenuItem key={code} value={code}>
                                    {name}
                                </MenuItem>
                            ))}
                        </Select>
                    </>
                )}
            </Stack>
        </ModalDialog>
    );
};

export default TranslateOptionsModal;
