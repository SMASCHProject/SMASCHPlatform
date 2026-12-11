'use client';

import { Stack } from '@mui/material';
import { ContentHeader, SchoolCard, SMASCHSnackbar, TextButton } from '../../components';
import { useBreakpoint, useTheme } from '../../hooks';
import { useLocale, useTranslations } from 'next-intl';
import { isCompact } from '../../types';
import { School } from '../../types/School';
import { H5, WrapContainer } from '../../styles';
import { Translate } from '@mui/icons-material';
import { useTranslateText, useTranslateTexts } from '../../hooks/useTranslate';
import { getCookieValue } from '../../utils';

type Props = {
    school: School;
    tandemSchools: School[];
    publicSchools: School[];
};

export const SchoolsOverviewScreen = ({ school, tandemSchools, publicSchools }: Props) => {
    const breakpoint = useBreakpoint();
    const { colors } = useTheme();
    const t = useTranslations('general');
    const locale = useLocale();

    const translateLang = getCookieValue('translate_lang') || locale.toUpperCase();

    const {
        translatedText: translatedSchoolVision,
        setShouldTranslate: setShouldTranslateSchoolVision,
        translationError: translationErrorSchool,
        setTranslationError: setTranslationErrorSchool
    } = useTranslateText(school?.vision, translateLang);

    const tandemSchoolVisions = tandemSchools.map((school) => school.vision);
    const {
        translatedTexts: translatedTandemSchoolVisions,
        setShouldTranslate: setShouldTranslateTandemSchoolVisions,
        translationError: translationErrorTandem,
        setTranslationError: setTranslationErrorTandem
    } = useTranslateTexts(tandemSchoolVisions, translateLang);

    const publicSchoolsVisions = publicSchools.map((school) => school.vision);
    const {
        translatedTexts: translatedPublicSchoolVisions,
        setShouldTranslate: setShouldTranslatePublicSchoolVisions,
        translationError: translationErrorPublic,
        setTranslationError: setTranslationErrorPublic
    } = useTranslateTexts(publicSchoolsVisions, translateLang);

    const hasTranslationError =
        translationErrorSchool || translationErrorTandem || translationErrorPublic;
    const clearTranslationErrors = () => {
        setTranslationErrorSchool(false);
        setTranslationErrorTandem(false);
        setTranslationErrorPublic(false);
    };

    const handleTranslate = async () => {
        setShouldTranslateSchoolVision(true);
        setShouldTranslateTandemSchoolVisions(true);
        setShouldTranslatePublicSchoolVisions(true);
    };

    const hasTranslatableContent =
        school?.vision?.text ||
        tandemSchools.some((school) => school.vision?.text) ||
        publicSchools.some((school) => school.vision?.text);

    const renderTranslateButton = () =>
        hasTranslatableContent ? (
            <TextButton label={t('translate')} icon={<Translate />} onClick={handleTranslate} />
        ) : null;

    return (
        <>
            <Stack
                ml={isCompact(breakpoint) ? 2 : 3}
                mr={isCompact(breakpoint) ? 4 : 3}
                gap={2}
                mb={5}
            >
                <ContentHeader
                    title={t('schools')}
                    additionalElements={[renderTranslateButton()]}
                />
                <Stack gap={3}>
                    <WrapContainer gap={1}>
                        <Stack gap={1}>
                            <H5 component='h2'>{t('my_school')}</H5>
                            <SchoolCard
                                school={{
                                    ...school,
                                    vision: { text: translatedSchoolVision }
                                }}
                                sx={{ width: 310 }}
                                headingLevel={3}
                            />
                        </Stack>
                        {tandemSchools.length > 0 && (
                            <Stack gap={1}>
                                <H5 component='h2'>{t('tandem_schools')}</H5>
                                <WrapContainer gap={2}>
                                    {tandemSchools.map((tandemSchool, index) => (
                                        <SchoolCard
                                            key={tandemSchool.documentId}
                                            school={{
                                                ...tandemSchool,
                                                vision: {
                                                    text: translatedTandemSchoolVisions[index]
                                                }
                                            }}
                                            sx={{ width: 310 }}
                                            headingLevel={3}
                                        />
                                    ))}
                                </WrapContainer>
                            </Stack>
                        )}
                    </WrapContainer>
                    {publicSchools.length > 0 && (
                        <Stack gap={1}>
                            <H5 component='h2'>{t('public_schools')}</H5>
                            <WrapContainer gap={2}>
                                {publicSchools.map((publicSchool, index) => (
                                    <SchoolCard
                                        key={publicSchool.documentId}
                                        school={{
                                            ...publicSchool,
                                            vision: {
                                                text:
                                                    translatedPublicSchoolVisions[index] ??
                                                    publicSchool.vision?.text
                                            }
                                        }}
                                        sx={{ width: 310 }}
                                        headingLevel={3}
                                    />
                                ))}
                            </WrapContainer>
                        </Stack>
                    )}
                </Stack>
            </Stack>
            <SMASCHSnackbar
                isOpen={hasTranslationError}
                toggleIsOpen={() => clearTranslationErrors()}
                message={t('translation_error')}
                contentPropsSx={{ backgroundColor: colors.error }}
            />
        </>
    );
};
