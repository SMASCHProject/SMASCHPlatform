'use client';
import {
    ContentHeader,
    FilledButton,
    SchoolCard,
    SMASCHSnackbar,
    TextButton
} from '../../components';
import { Admin, isCompact, SchoolMember } from '../../types';
import { useBreakpoint, useTheme, useToggle } from '../../hooks';
import { useLocale, useTranslations } from 'next-intl';
import {
    ProfileContent,
    ProfileLeftContainer,
    ProfileMainContainer,
    ProfileRightContainer
} from './styles';
import { Box } from '@mui/material';
import { ProfileInfo } from './profile-info/ProfileInfo';
import { Edit, Translate } from '@mui/icons-material';
import { ContactModal } from '../../components/contact-modal/ContactModal';
import { useRouter } from 'next/navigation';
import { School } from '../../types/School';
import { Protopractice } from '../../types/Protopractice';
import { EditProfileModal } from './edit-modal/EditProfileModal';
import { WelcomeModal } from './welcome-modal/WelcomeModal';
import { getCookieValue } from '../../utils';
import { useTranslateText } from '../../hooks/useTranslate';

type ProfileScreenProps = {
    user: SchoolMember | Admin;
    protopractices: Protopractice[];
    school?: School;
    isOwnProfile?: boolean;
};

export const ProfileScreen = ({
    user,
    protopractices,
    school,
    isOwnProfile = false
}: ProfileScreenProps) => {
    const router = useRouter();
    const breakpoint = useBreakpoint();
    const { colors } = useTheme();
    const t = useTranslations('general');
    const locale = useLocale();

    const [showContactPopup, toggleContactPopup] = useToggle();
    const [showEditModal, toggleEditModal] = useToggle();

    const onContact = () => toggleContactPopup(true);
    const translateLang = getCookieValue('translate_lang') || locale.toUpperCase();

    const renderEditButton = () => (
        <FilledButton
            icon={<Edit />}
            label={t('edit_profile')}
            onClick={() => toggleEditModal(true)}
        />
    );

    const hasTranslatableContent =
        user?.job?.text ||
        user?.additionalRole?.text ||
        user?.interests?.text ||
        school?.vision?.text;

    const renderTranslateButton = () =>
        hasTranslatableContent ? (
            <TextButton label={t('translate')} icon={<Translate />} onClick={handleTranslate} />
        ) : null;

    const {
        translatedText: translatedJob,
        setShouldTranslate: setShouldTranslateJob,
        translationError: translationErrorJob,
        setTranslationError: setTranslationErrorJob
    } = useTranslateText(user?.job, translateLang);
    const {
        translatedText: translatedAdditionalRole,
        setShouldTranslate: setShouldTranslateAdditionalRole,
        translationError: translationErrorRole,
        setTranslationError: setTranslationErrorRole
    } = useTranslateText(user?.additionalRole, translateLang);
    const {
        translatedText: translatedInterests,
        setShouldTranslate: setShouldTranslateInterests,
        translationError: translationErrorInterests,
        setTranslationError: setTranslationErrorInterests
    } = useTranslateText(user?.interests, translateLang);
    const {
        translatedText: translatedSchoolVision,
        setShouldTranslate: setShouldTranslateSchoolVision,
        translationError: translationErrorVision,
        setTranslationError: setTranslationErrorVision
    } = useTranslateText(school?.vision, translateLang);

    const hasTranslationError =
        translationErrorJob ||
        translationErrorRole ||
        translationErrorInterests ||
        translationErrorVision;
    const clearTranslationErrors = () => {
        setTranslationErrorJob(false);
        setTranslationErrorRole(false);
        setTranslationErrorInterests(false);
        setTranslationErrorVision(false);
    };

    const handleTranslate = async () => {
        setShouldTranslateJob(true);
        setShouldTranslateAdditionalRole(true);
        setShouldTranslateInterests(true);
        setShouldTranslateSchoolVision(true);
    };

    return (
        <>
            <Box ml={isCompact(breakpoint) ? 2 : 3} mr={isCompact(breakpoint) ? 4 : 3}>
                <ContentHeader
                    title={isOwnProfile ? t('my_profile') : t('member')}
                    additionalElements={
                        isOwnProfile ? [renderEditButton()] : [renderTranslateButton()]
                    }
                    hasBackButton={true}
                    onGoBack={router.back}
                />
                <ProfileMainContainer breakpoint={breakpoint} my={3}>
                    <ProfileLeftContainer width={'100%'}>
                        <ProfileContent breakpoint={breakpoint}>
                            <ProfileInfo
                                user={{
                                    ...user,
                                    job: { text: translatedJob ?? user.job?.text },
                                    additionalRole: {
                                        text: translatedAdditionalRole ?? user.additionalRole?.text
                                    },
                                    interests: { text: translatedInterests ?? user.interests?.text }
                                }}
                                protopractices={protopractices}
                                isOwnProfile={isOwnProfile}
                                onContact={onContact}
                            />
                        </ProfileContent>
                    </ProfileLeftContainer>

                    {school && (
                        <ProfileRightContainer breakpoint={breakpoint}>
                            <SchoolCard
                                school={{
                                    ...school,

                                    vision: {
                                        text: translatedSchoolVision ?? school?.vision?.text
                                    }
                                }}
                                // Sits below the name (h2) with no intermediate heading.
                                headingLevel={3}
                            />
                        </ProfileRightContainer>
                    )}
                </ProfileMainContainer>
            </Box>
            {isOwnProfile && <WelcomeModal user={user} openEditModal={toggleEditModal} />}
            <ContactModal
                showContactPopup={showContactPopup}
                toggleContactPopup={toggleContactPopup}
                user={user}
            />
            <EditProfileModal isOpen={showEditModal} close={toggleEditModal} user={user} />
            <SMASCHSnackbar
                isOpen={hasTranslationError}
                toggleIsOpen={() => clearTranslationErrors()}
                message={t('translation_error')}
                contentPropsSx={{ backgroundColor: colors.error }}
            />
        </>
    );
};
