import { Add, ArrowForward } from '@mui/icons-material';
import { CircularProgress, Divider, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ROUTES } from '../../../../constants';
import { setSchoolEditRights } from '../../../api/users';
import { LanguageInfo, ProfilePicture, SMASCHSnackbar, TextButton } from '../../../components';
import { Dropdown } from '../../../components/dropdown/Dropdown';
import { useTheme, useToggle } from '../../../hooks';
import { useCustomNavigate } from '../../../hooks/useCustomNavigate';
import { getLogger } from '../../../logger/logger';
import { Body1Bold, Body2, Center, H6, LinkOverlay, Row } from '../../../styles';
import { NestedSchoolMember, Pronouns, SchoolEditRights, User } from '../../../types';
import { getInititals, isEditRights, isPupilAccount, isSchoolOfUser } from '../../../utils';
import { MemberRow, MembersCard, PronounsText } from '../styles';
import { InviteMemberModal } from './InviteMemberModal';

const logger = getLogger('memberSection');

type Props = {
    user: User;
    members: NestedSchoolMember[];
    isFullScreen?: boolean;
};

export const MemberSection = ({ members, user, isFullScreen }: Props) => {
    const t = useTranslations('schools');
    const t_general = useTranslations('general');
    const t_profile = useTranslations('profile');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const { colors } = useTheme();
    const { buildProfilePath, navigateToSchoolMemberList } = useCustomNavigate();
    const [showInviteModal, toggleInviteModal] = useToggle();
    const [showSnackbar, toggleSnackbar] = useToggle();
    const [snackbarMessage, setSnackbarMessage] = useState('');

    if (!user.school)
        return (
            <Stack justifyContent='center' alignItems='center' p={8}>
                <CircularProgress size={40} />
            </Stack>
        );

    const { school } = user;
    const isOwnSchool = isSchoolOfUser(user.school, user);
    const currentUserIsAdmin = isOwnSchool && user.schoolEditRights === SchoolEditRights.Admin;

    const sortedMembers = members
        .filter((m) => !isPupilAccount(m))
        .sort((a, b) => {
            // Move current user to the top
            if (a.documentId === user.documentId) return -1;
            if (b.documentId === user.documentId) return 1;

            // Fallback to role-based sorting
            const rolePriority = {
                [SchoolEditRights.Admin]: 0,
                [SchoolEditRights.Editor]: 1,
                [SchoolEditRights.Member]: 2
            };

            const roleA = a.schoolEditRights || SchoolEditRights.Member;
            const roleB = b.schoolEditRights || SchoolEditRights.Member;

            return rolePriority[roleA] - rolePriority[roleB];
        });

    const showMoreButton = !isFullScreen;
    const membersList = showMoreButton ? sortedMembers.slice(0, 5) : sortedMembers;

    const dropdownOptions = [
        { displayText: t('view_rights_admin'), value: SchoolEditRights.Admin },
        { displayText: t('view_rights_editor'), value: SchoolEditRights.Editor },
        { displayText: t('view_rights_member'), value: SchoolEditRights.Member }
    ];

    const adminCount = sortedMembers.filter(
        (m) => m.schoolEditRights === SchoolEditRights.Admin
    ).length;

    const renderMemberRow = (member: NestedSchoolMember, index: number) => {
        const {
            documentId,
            username,
            profilePicture,
            pronouns,
            spokenLanguages,
            schoolEditRights
        } = member;
        const isLastElement = index === sortedMembers.length - 1;
        const isOwnUser = documentId === user.documentId;
        const isLastAdmin = schoolEditRights === SchoolEditRights.Admin && adminCount <= 1;
        const name = isOwnUser ? t('you') : member.username;

        const onChangeEditRights = (newEditRights: string) => {
            isEditRights(newEditRights) &&
                setSchoolEditRights(member.id, newEditRights).then((res) => {
                    if (res.error) {
                        logger.error(
                            { err: res.error, memberId: member.id },
                            'Could not update member edit rights'
                        );

                        setSnackbarMessage(t('update_user_rights_error'));
                        if (res.error.status === 403)
                            setSnackbarMessage(t('update_user_rights_unauthorized'));
                        else setSnackbarMessage(t('update_user_rights_error'));
                    } else {
                        setSnackbarMessage(t('update_user_rights_success'));
                        close();
                    }
                    toggleSnackbar(true);
                });
        };

        const profilePath = buildProfilePath(ROUTES.Profile, member.id);
        const hidePronouns = pronouns === Pronouns.None || !pronouns;
        return (
            <Stack key={documentId}>
                <MemberRow key={member.documentId} py={1.5} isFullScreen={isFullScreen}>
                    <Row gap={2} sx={{ cursor: 'pointer', position: 'relative' }}>
                        <ProfilePicture
                            isAvatar
                            imageUrl={profilePicture?.url}
                            initials={getInititals(username)}
                        />
                        <Row gap={1}>
                            <Body1Bold>
                                <LinkOverlay href={profilePath}>{name}</LinkOverlay>
                            </Body1Bold>
                            {!isOwnUser && !hidePronouns && (
                                <PronounsText>{t_profile(pronouns)}</PronounsText>
                            )}
                        </Row>
                    </Row>

                    {isFullScreen && (
                        <Center>
                            <LanguageInfo languages={spokenLanguages} />
                        </Center>
                    )}

                    {currentUserIsAdmin ? (
                        <Dropdown
                            options={dropdownOptions}
                            // One dropdown per row -- without the name they are
                            // indistinguishable for screen readers
                            ariaLabel={t_a11y('rights_for_user', { name })}
                            initialValue={schoolEditRights ?? SchoolEditRights.Member}
                            onChangeOption={onChangeEditRights}
                            sx={{ justifySelf: 'flex-end', padding: 0 }}
                            disabled={isLastAdmin}
                        />
                    ) : (
                        schoolEditRights === SchoolEditRights.Admin && (
                            <Body2
                                sx={{
                                    justifySelf: 'flex-end',
                                    alignSelf: 'center',
                                    color: colors.onSurfaceSecondary
                                }}
                            >
                                {t('view_rights_admin')}
                            </Body2>
                        )
                    )}
                </MemberRow>
                {!isLastElement && <Divider flexItem />}
            </Stack>
        );
    };

    return (
        <>
            <MembersCard isFullScreen>
                <Row stretch>
                    <H6 component='h3'>{t_general('members')}</H6>
                    {true && (
                        <TextButton
                            icon={<Add />}
                            label={t_general('add_member')}
                            onClick={() => toggleInviteModal()}
                        />
                    )}
                </Row>
                <Stack>
                    {membersList.map(renderMemberRow)}
                    {showMoreButton && (
                        <TextButton
                            icon={<ArrowForward />}
                            label={t_general('show_more')}
                            sx={{ alignSelf: 'flex-end', mt: 1 }}
                            onClick={() => navigateToSchoolMemberList(school.documentId)}
                        />
                    )}
                </Stack>
            </MembersCard>
            <InviteMemberModal isOpen={showInviteModal} close={toggleInviteModal} />
            <SMASCHSnackbar
                isOpen={showSnackbar}
                toggleIsOpen={toggleSnackbar}
                message={snackbarMessage}
            />
        </>
    );
};
