'use client';

import { useTranslations } from 'next-intl';
import { School } from '../../types/School';
import { ClampedText, EmptySchoolImage, SchoolCardContainer, SchoolImage } from './styles';
import { CardMedia, CardProps, Stack } from '@mui/material';
import { Body1Bold, Body2, H6, LinkOverlay } from '../../styles';
import { LanguageInfo } from '../language-info/LanguageInfo';
import { useCustomNavigate } from '../../hooks/useCustomNavigate';
import { School as SchoolIcon } from '@mui/icons-material';
import { useTheme } from '../../hooks';

interface Props extends CardProps {
    school: School;
    /** See ProtopracticeCard: the level depends on the location, not on the card. */
    headingLevel: 2 | 3 | 4;
}

export const SchoolCard = ({ school, headingLevel, ...cardProps }: Props) => {
    const t = useTranslations('schools');
    const { buildSchoolDetailsPath } = useCustomNavigate();
    const { colors } = useTheme();
    const { name, galleryImages, spokenLanguages } = school;
    const titlePicture = galleryImages.length > 0 ? galleryImages[0] : null;

    return (
        <SchoolCardContainer component='article' {...cardProps}>
            <CardMedia>
                {titlePicture ? (
                    // Decorative: the school name sits right next to it. This used to be the
                    // literal 'title-picture', which screen readers read out verbatim.
                    <SchoolImage alt='' src={titlePicture.url} height={200} width={300} />
                ) : (
                    <EmptySchoolImage aria-hidden>
                        <SchoolIcon />
                    </EmptySchoolImage>
                )}
            </CardMedia>

            <Stack p={2} gap={2} flex={1} justifyContent={'space-between'}>
                <Stack>
                    <H6 component={`h${headingLevel}`}>
                        <LinkOverlay href={buildSchoolDetailsPath(school.documentId)}>
                            {name}
                        </LinkOverlay>
                    </H6>
                    <Body2>{`${school.city} | ${school.country}`}</Body2>
                </Stack>
                <Stack flex={1}>
                    <Body1Bold>{t('vision')}</Body1Bold>
                    {school.vision?.text ? (
                        <ClampedText>{school.vision.text}</ClampedText>
                    ) : (
                        <Body2 color={colors.onSurfaceDim}>{t('vision_placeholder')}</Body2>
                    )}
                </Stack>
                <LanguageInfo languages={spokenLanguages} placeholder={t('school_keyfact_4')} />
            </Stack>
        </SchoolCardContainer>
    );
};
