'use client';
import { Edit, Group, GroupAdd, Translate } from '@mui/icons-material';
import { Stack } from '@mui/material';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
    ContentHeader,
    FilledButton,
    LanguageInfo,
    ProfilePicture,
    SMASCHSnackbar,
    TextButton
} from '../../components';
import { useBreakpoint, useTheme, useToggle } from '../../hooks';
import { useTranslateText, useTranslateTexts } from '../../hooks/useTranslate';
import { Body1, Body2, Body2Link, Column, H5, Row } from '../../styles';
import { getBreakpointValue, isCompact, isExpanded, PrivacyLevel, User } from '../../types';
import { Protopractice } from '../../types/Protopractice';
import { School } from '../../types/School';
import {
    getCookieValue,
    hasEditRights,
    isPupilAccount,
    isSchoolOfUser,
    openInNewTab
} from '../../utils';
import { mapPupilCountToLabel } from '../../utils/school';
import { GallerySection } from './gallery-section/GallerySection';
import { MediaSection } from './media-section/MediaSection';
import { MemberSection } from './member-section/MemberSection';
import { ProtopracticeSection } from './protopractice-section/ProtopracticeSection';
import { SchoolDetailsCard } from './styles';
import { EditSchoolModal } from './edit-school-profile/EditSchoolModal';

interface Props {
    school: School;
    user: User;
    protopractices: Protopractice[];
}

const SchoolDetailsScreen = ({ school, user, protopractices }: Props) => {
    const breakpoint = useBreakpoint();
    const router = useRouter();
    const { colors } = useTheme();
    const t = useTranslations('schools');
    const t_general = useTranslations('general');
    const locale = useLocale();

    const [showEditModal, toggleEditModal] = useToggle(false);
    const [editResult, setEditResult] = useState<'success' | 'media_error'>();

    const isOwnSchool = isSchoolOfUser(school, user);
    const isEditor = isOwnSchool && hasEditRights(user);
    const {
        name,
        country,
        city,
        website,
        pupilCount,
        pupilMinAge,
        pupilMaxAge,
        spokenLanguages,
        galleryImages,
        members
    } = school;
    const avatarUrl = galleryImages.length > 0 ? galleryImages[0].url : undefined;
    const translateLang = getCookieValue('translate_lang') || locale.toUpperCase();

    const {
        translatedTexts: translatedInterests,
        setShouldTranslate: setShouldTranslateInterests,
        translationError: translationErrorInterests,
        setTranslationError: setTranslationErrorInterests
    } = useTranslateTexts(school?.interests, translateLang);
    const {
        translatedText: translatedVision,
        setShouldTranslate: setShouldTranslateVision,
        translationError: translationErrorVision,
        setTranslationError: setTranslationErrorVision
    } = useTranslateText(school?.vision, translateLang);
    const {
        translatedText: translatedMotivation,
        setShouldTranslate: setShouldTranslateMotivation,
        translationError: translationErrorMotivation,
        setTranslationError: setTranslationErrorMotivation
    } = useTranslateText(school?.motivation, translateLang);

    const hasTranslationError =
        translationErrorInterests || translationErrorVision || translationErrorMotivation;
    const clearTranslationErrors = () => {
        setTranslationErrorInterests(false);
        setTranslationErrorVision(false);
        setTranslationErrorMotivation(false);
    };

    const handleTranslate = async () => {
        setShouldTranslateInterests(true);
        setShouldTranslateVision(true);
        setShouldTranslateMotivation(true);
    };

    const hasTranslatableContent =
        school?.interests?.some((interest) => interest.text) ||
        school?.vision?.text ||
        school?.motivation?.text;

    const renderTranslateButton = () =>
        hasTranslatableContent ? (
            <TextButton
                label={t_general('translate')}
                icon={<Translate />}
                onClick={handleTranslate}
            />
        ) : null;

    const renderEditButton = () =>
        isEditor ? (
            <FilledButton
                icon={<Edit />}
                label={t_general('edit_school')}
                onClick={() => toggleEditModal(true)}
            />
        ) : null;

    const renderPupilCount = () => {
        return (
            <Row gap={1}>
                <GroupAdd />
                {pupilCount ? (
                    <Body2>{t('pupil_count', { count: mapPupilCountToLabel(pupilCount) })}</Body2>
                ) : (
                    <Body2 color={colors.onSurfaceDim}>{t('pupil_count_empty')}</Body2>
                )}
            </Row>
        );
    };

    const renderAgeRange = () => {
        const isEmpty = pupilMinAge === undefined && pupilMaxAge === undefined;

        return (
            <Row gap={1}>
                <Group />
                {isEmpty ? (
                    <Body2 color={colors.onSurfaceDim}>{t('age_range_empty')}</Body2>
                ) : (
                    <Body2>
                        {t('age_range', {
                            range: `${pupilMinAge ?? '?'} - ${pupilMaxAge ?? '?'}`
                        })}
                    </Body2>
                )}
            </Row>
        );
    };

    const renderPrivacyHint = () => {
        const getPrivacyHint = () => {
            switch (school.profileVisibility) {
                case PrivacyLevel.Nobody:
                    return t('privacy_hint_nobody');
                case PrivacyLevel.School:
                    return t('privacy_hint_school');
                case PrivacyLevel.SchoolAndTandem:
                    return t('privacy_hint_school_and_tandem');
                case PrivacyLevel.Everybody:
                    return t('privacy_hint_everybody');
                default:
                    return school.profileVisibility;
            }
        };

        return (
            <Stack sx={{ backgroundColor: colors.secondaryLight }} p={2}>
                <Body1>
                    {t('privacy_hint_info')} {getPrivacyHint()}
                </Body1>
            </Stack>
        );
    };

    const renderLeftContainer = () => (
        <Column
            width={hasRightContainer && isExpanded(breakpoint) ? '65%' : '100%'}
            gap={2}
            flex={1}
        >
            <SchoolDetailsCard>
                <Row gap={4}>
                    <ProfilePicture
                        isSchool
                        backgroundColor={colors.surfaceContainerHigh}
                        imageUrl={avatarUrl}
                        size={getBreakpointValue(breakpoint, 80, 100, 150)}
                    />
                    <Stack gap={1} flex={1}>
                        <H5 component='h2'>{name}</H5>
                        <Body2>{`${city} | ${country}`}</Body2>
                        {website && (
                            <Body2Link onClick={() => openInNewTab(website)}>{website}</Body2Link>
                        )}
                        <Row gap={3}>
                            {renderPupilCount()}
                            {renderAgeRange()}
                            <LanguageInfo languages={spokenLanguages} />
                        </Row>
                    </Stack>
                </Row>
                {isEditor && renderPrivacyHint()}
                {galleryImages.length === 1 ? (
                    <MediaSection media={galleryImages[0]} />
                ) : (
                    <GallerySection media={galleryImages} showPlaceholder={isEditor} />
                )}
                <MediaSection
                    showPlaceholder={isEditor}
                    media={school.interestsMedia}
                    tags={translatedInterests}
                    title={t('interests')}
                    placeholder={t('interests_placeholder')}
                />
                <MediaSection
                    showPlaceholder={isEditor}
                    media={school.motivationMedia}
                    title={t('motivation')}
                    text={translatedMotivation}
                    placeholder={t('motivation_placeholder')}
                />
                <MediaSection
                    showPlaceholder={isEditor}
                    media={school.visionMedia}
                    title={t('vision')}
                    text={translatedVision}
                    placeholder={t('vision_placeholder')}
                />
                {!isPupilAccount(user) && <ProtopracticeSection protopractices={protopractices} />}
            </SchoolDetailsCard>
        </Column>
    );

    const renderRightContainer = () => <MemberSection user={user} members={school.members} />;

    const hasRightContainer = isEditor && members.length > 0;

    return (
        <>
            <Stack
                ml={isCompact(breakpoint) ? 2 : 3}
                mr={isCompact(breakpoint) ? 4 : 3}
                gap={2}
                mb={5}
            >
                <ContentHeader
                    title={isOwnSchool ? t_general('my_school') : t_general('school')}
                    hasBackButton={true}
                    onGoBack={router.back}
                    additionalElements={isEditor ? [renderEditButton()] : [renderTranslateButton()]}
                />
                <Stack gap={3} direction={isExpanded(breakpoint) ? 'row' : 'column'}>
                    {renderLeftContainer()}
                    {hasRightContainer && renderRightContainer()}
                </Stack>
            </Stack>
            {showEditModal && (
                <EditSchoolModal
                    isOpen={showEditModal}
                    close={toggleEditModal}
                    onSaved={(allMediaUploaded) =>
                        setEditResult(allMediaUploaded ? 'success' : 'media_error')
                    }
                    school={school}
                />
            )}
            <SMASCHSnackbar
                isOpen={!!editResult}
                toggleIsOpen={() => setEditResult(undefined)}
                message={
                    editResult === 'media_error'
                        ? t_general('edit_media_upload_error')
                        : t_general('edit_success_message')
                }
                contentPropsSx={
                    editResult === 'media_error' ? { backgroundColor: colors.error } : undefined
                }
            />
            <SMASCHSnackbar
                isOpen={hasTranslationError}
                toggleIsOpen={() => clearTranslationErrors()}
                message={t_general('translation_error')}
                contentPropsSx={{ backgroundColor: colors.error }}
            />
        </>
    );
};

export { SchoolDetailsScreen };
