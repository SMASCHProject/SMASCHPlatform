'use client';
import { useTheme } from '@emotion/react';
import { Mail } from '@mui/icons-material';
import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { IconButton, LanguageInfo, ProtopracticeCard } from '../../../components';
import { NoEntries } from '../../../components/no-entries/NoEntries';
import { ProfilePicture } from '../../../components/profile-picture/ProfilePicture';
import {
    ChipContainerProps,
    ChipStyle,
    LoadingTagContainer
} from '../../../components/tag-container/TagContainer';
import { useBreakpoint, useLocale } from '../../../hooks';
import { Body1, Body2, Body2Link, Column, H5, H6, Row, StretchContainer } from '../../../styles';
import { Admin, getBreakpointValue, SchoolMember } from '../../../types';
import { Protopractice } from '../../../types/Protopractice';
import { getLocalizedNames, sortProtopractices } from '../../../utils';
import { ProfileInfoContainer } from './styles';

/* To avoid server from trying to access DOM element in component */
const TagContainer = dynamic<ChipContainerProps>(
    () =>
        import('../../../components/tag-container/TagContainer').then(
            (module) => module.TagContainer
        ),
    {
        ssr: false,
        loading: () => <LoadingTagContainer />
    }
);

type ProfileInfoProps = {
    user: SchoolMember | Admin;
    protopractices: Protopractice[];
    isOwnProfile: boolean;
    onContact: () => void;
};

export const ProfileInfo = ({
    user,
    isOwnProfile,
    onContact,
    protopractices
}: ProfileInfoProps) => {
    const t = useTranslations('profile');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const t_general = useTranslations('general');
    const theme = useTheme();
    const breakpoint = useBreakpoint();
    const { locale } = useLocale();

    const { currentProtopractices, finishedProtopractices } = sortProtopractices(protopractices);

    const {
        profilePicture,
        firstname,
        lastname,
        pronouns,
        email,
        interests,
        job,
        additionalRole,
        spokenLanguages,
        subjects
    } = user;

    const canContact = !isOwnProfile && !!user.canContact;

    const renderProfileSection = (title: string, content: React.ReactNode | null) =>
        content && (
            <Column gap={2}>
                <H6 component='h3'>{title}</H6>
                {content}
            </Column>
        );

    const renderTextOrPlaceholder = (text: string | undefined, placeholder: string) =>
        text ? (
            <Body2>{text}</Body2>
        ) : isOwnProfile ? (
            <Body2 color={theme.colors.disabledText}>{placeholder}</Body2>
        ) : null;

    const renderSubjects = () => {
        const subjectTags = getLocalizedNames(subjects, locale).map((title) => ({
            title,
            styleVariant: ChipStyle.SurfaceWithBorder
        }));

        return renderProfileSection(
            t('subjects'),
            subjectTags.length > 0 ? (
                <TagContainer tags={subjectTags} />
            ) : isOwnProfile ? (
                <Body2 color={theme.colors.disabledText}>{t('subjects_placeholder')}</Body2>
            ) : null
        );
    };

    const renderProtopracticeSection = (entries: Protopractice[]) => {
        return entries.length > 0 ? (
            <StretchContainer gap={2}>
                {entries.map((protopractice) => (
                    // Detail page: h1 page title, h2 name, h3 section title, h4 card.
                    <ProtopracticeCard
                        key={protopractice.id}
                        protopractice={protopractice}
                        headingLevel={4}
                    />
                ))}
            </StretchContainer>
        ) : (
            <NoEntries />
        );
    };

    return (
        <ProfileInfoContainer>
            <Row gap={4}>
                <ProfilePicture
                    backgroundColor={theme.colors.surfaceContainerHigh}
                    imageUrl={profilePicture?.url}
                    size={getBreakpointValue(breakpoint, 80, 100, 150)}
                />
                <Stack gap={1} flex={1}>
                    <Row stretch>
                        <Row gap={1} alignItems={'baseline'}>
                            <H5 component='h2'>{`${firstname} ${lastname}`}</H5>
                            {pronouns && (
                                <Body1 color={theme.colors.disabledText}>{t(pronouns)}</Body1>
                            )}
                        </Row>
                        {canContact && (
                            <IconButton
                                aria-label={t_a11y('contact_user', {
                                    name: `${firstname} ${lastname}`
                                })}
                                icon={<Mail />}
                                onClick={onContact}
                            />
                        )}
                    </Row>
                    {renderTextOrPlaceholder(job?.text, t('job_placeholder'))}
                    {/* Absent for a foreign profile the viewer may not contact -- the CMS omits
                    it from the response rather than the FE hiding it. */}
                    {email && <Body2Link href={'mailto:' + email}>{email}</Body2Link>}
                    <LanguageInfo
                        languages={spokenLanguages}
                        placeholder={isOwnProfile ? t('languages_placeholder') : undefined}
                    />
                </Stack>
            </Row>

            {renderSubjects()}
            {renderProfileSection(
                t('informal_role'),
                renderTextOrPlaceholder(additionalRole?.text, t('informal_role_placeholder'))
            )}
            {renderProfileSection(
                t('interests'),
                renderTextOrPlaceholder(interests?.text, t('interests_placeholder'))
            )}
            {renderProfileSection(
                t_general('current_protopractices'),
                renderProtopracticeSection(currentProtopractices)
            )}
            {renderProfileSection(
                t_general('finished_protopractices'),
                renderProtopracticeSection(finishedProtopractices)
            )}
        </ProfileInfoContainer>
    );
};
