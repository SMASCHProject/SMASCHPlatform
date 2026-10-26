'use client';

import { Add, Group, School as SchoolIcon } from '@mui/icons-material';
import { CircularProgress, Divider, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { ROUTES } from '../../../../constants';
import { updateProtopractice } from '../../../api/protopractices/updateProtopractice';
import { ProfilePicture, TextButton } from '../../../components';
import { Dropdown } from '../../../components/dropdown/Dropdown';
import { useInitialize } from '../../../hooks';
import { useCustomNavigate } from '../../../hooks/useCustomNavigate';
import { getLogger } from '../../../logger/logger';
import { Body1Bold, Body3, H6, LinkOverlay, Row } from '../../../styles';
import { NestedSchoolMember, Pronouns, PupilsGroup, User } from '../../../types';
import {
    mapMakeAdminUpdateToBody,
    mapMakeEditorUpdateToBody,
    Protopractice,
    ProtopracticePOV
} from '../../../types/Protopractice';
import { School } from '../../../types/School';
import { getInititals, isPupilAccount } from '../../../utils';
import {
    SchoolMemberListContainer,
    SchoolMemberListHead,
    SchoolMembersListsContainer
} from '../styles';
import { AddMembersModal } from './AddMembersModal';
import { EditGroupAccountsModal } from './EditGroupAccountsModal';
import { PlaceholderCircle, PronounsText } from './styles';
import { useProtopracticeMembers } from './usePPMembers';

const logger = getLogger('memberList');

interface Props {
    protopractice: Protopractice;
    pov: ProtopracticePOV;
    user?: User;
}

const MemberList = ({ protopractice, pov, user }: Props) => {
    const t = useTranslations('general');
    const t_profile = useTranslations('profile');
    const t_reg = useTranslations('register_login');
    const t_pp = useTranslations('pp');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const { buildProfilePath } = useCustomNavigate();

    const [memberListLoading, setMemberListLoading] = useState<number>();
    const [showAddParticipantModalForSchool, toggleAddParticipantModal] = useState<number>();

    const {
        schools,
        owners,
        participatingTeachers,
        groupAccounts,
        refreshMembers,
        refreshSchools,
        setMembers,
        setOwners
    } = useProtopracticeMembers(protopractice);

    const [showEditGroupAccountsModalForSchool, setShowEditGroupAccountsModalForSchool] =
        useState<School>();

    const canEditMembers = pov === ProtopracticePOV.Admin;

    useInitialize(() => {
        refreshSchools();
        refreshMembers();
    });

    const getGroupAccountsForSchool = useCallback(
        (s?: School) =>
            s ? groupAccounts.filter((a) => s.members.some((m) => m.id === a.id)) : [],
        [groupAccounts]
    );

    const getUserOptions = useCallback(() => {
        if (showAddParticipantModalForSchool === undefined) return [];
        const selectedSchool = schools[showAddParticipantModalForSchool];
        const selectedSchoolMembers = selectedSchool.members;

        // Get users to invite, that are not pupil accounts, not already members and belong to the selected school
        return selectedSchoolMembers.filter(
            (user) =>
                !isPupilAccount(user) &&
                !participatingTeachers.some((m) => m.id === user.id) &&
                !owners.some((o) => o.id === user.id)
        );
    }, [showAddParticipantModalForSchool, schools, participatingTeachers, owners]);

    const onCloseGroupAccountsModal = (shouldRefresh?: boolean) => {
        if (shouldRefresh) {
            refreshMembers();
            refreshSchools();
        }
        setShowEditGroupAccountsModalForSchool(undefined);
    };

    const renderMemberRow = (
        member: NestedSchoolMember,
        isOwner: boolean,
        isLastAdmin: boolean,
        listIndex: number
    ) => {
        const { documentId, username, profilePicture, pronouns } = member;

        const dropdownOptions = [
            { displayText: t('admin'), value: 'admin' },
            { displayText: t('can_edit'), value: 'participant' }
        ];

        const profilePath = buildProfilePath(ROUTES.Profile, member.id);
        const hidePronouns = pronouns === Pronouns.None || !pronouns;

        const onChangeEditRights = (newEditRights: string) => {
            const makeAdmin = newEditRights === 'admin';
            const mappedUpdate = makeAdmin
                ? mapMakeAdminUpdateToBody(protopractice, member)
                : mapMakeEditorUpdateToBody(protopractice, member);

            setMemberListLoading(listIndex);
            updateProtopractice(protopractice.documentId, mappedUpdate).then((result) => {
                setMemberListLoading(undefined);
                if (result.protopractice) {
                    if (makeAdmin) {
                        setOwners([...owners, member]);
                        setMembers(participatingTeachers.filter((m) => m.id !== member.id));
                    } else {
                        setOwners(owners.filter((o) => o.id !== member.id));
                        setMembers([...participatingTeachers, member]);
                    }
                } else {
                    logger.error(
                        { err: result.error, memberId: member.id },
                        'Could not update protopractice member'
                    );
                }
            });
        };

        return (
            <Stack key={documentId}>
                <Row stretch key={member.documentId} gap={1}>
                    <Row gap={2} sx={{ cursor: 'pointer', position: 'relative' }}>
                        <ProfilePicture
                            isAvatar
                            imageUrl={profilePicture?.url}
                            initials={getInititals(username)}
                        />
                        <Row gap={1}>
                            <Body1Bold>
                                <LinkOverlay href={profilePath}>{username}</LinkOverlay>
                            </Body1Bold>
                            {!hidePronouns && <PronounsText>{t_profile(pronouns)}</PronounsText>}
                        </Row>
                    </Row>

                    {canEditMembers ? (
                        <Dropdown
                            options={dropdownOptions}
                            // One dropdown per row -- without the name they are
                            // indistinguishable for screen readers
                            ariaLabel={t_a11y('rights_for_user', { name: username })}
                            disabled={isLastAdmin}
                            initialValue={isOwner ? 'admin' : 'participant'}
                            onChangeOption={onChangeEditRights}
                            sx={{ justifySelf: 'flex-end', padding: 0 }}
                        />
                    ) : isOwner ? (
                        <Body3>{t('admin')}</Body3>
                    ) : null}
                </Row>
            </Stack>
        );
    };

    const renderGroupAccountRow = (member: PupilsGroup) => {
        const { documentId, username } = member;
        return (
            <Row key={documentId} gap={2} py={1.5}>
                <PlaceholderCircle>
                    <Group />
                </PlaceholderCircle>
                <Body1Bold>{username}</Body1Bold>
            </Row>
        );
    };

    const renderMemberList = (index: number) => {
        if (index >= schools.length) return null;
        const school = schools[index];
        const schoolImage = school.galleryImages.length > 0 ? school.galleryImages[0] : null;

        const adminsOfSchool = owners.filter((a) => school.members.some((m) => m.id === a.id));

        const participantsOfSchool = participatingTeachers.filter((a) =>
            school.members.some((m) => m.id === a.id)
        );
        const groupAccountsOfSchool = getGroupAccountsForSchool(school);

        const isLastAdmin = (userId: number) =>
            adminsOfSchool.length === 1 && adminsOfSchool[0].id === userId;

        return (
            <SchoolMemberListContainer key={school.documentId}>
                <SchoolMemberListHead schoolIndex={index}>
                    <H6 component='h2'>{t('school') + ' ' + (index + 1).toString()}</H6>
                </SchoolMemberListHead>
                {memberListLoading === index ? (
                    <Stack justifyContent={'center'} alignItems={'center'} py={8}>
                        <CircularProgress size={40} />
                    </Stack>
                ) : (
                    <Stack px={3} gap={2} pb={2}>
                        <Row gap={2}>
                            {schoolImage ? (
                                <ProfilePicture imageUrl={schoolImage.url} />
                            ) : (
                                <PlaceholderCircle>
                                    <SchoolIcon />
                                </PlaceholderCircle>
                            )}
                            <Body1Bold>{school.name}</Body1Bold>
                        </Row>
                        <Divider flexItem />
                        <Row stretch>
                            <H6 component='h2'>{t('participants')}</H6>
                            {canEditMembers && (
                                <TextButton
                                    icon={<Add />}
                                    label={t('add_participants')}
                                    onClick={() => toggleAddParticipantModal(index)}
                                    disabled={protopractice.isFinished}
                                />
                            )}
                        </Row>
                        {adminsOfSchool.map((m) =>
                            renderMemberRow(m, true, isLastAdmin(m.id), index)
                        )}
                        {participantsOfSchool.map((m) => renderMemberRow(m, false, false, index))}

                        <>
                            <Divider flexItem />
                            <H6 component='h2'>{t_reg('group_tile_title')}</H6>
                            <Stack>{groupAccountsOfSchool.map(renderGroupAccountRow)}</Stack>
                            {user && !isPupilAccount(user) && (
                                <TextButton
                                    label={t_pp('edit_group_accounts')}
                                    onClick={() => setShowEditGroupAccountsModalForSchool(school)}
                                    sx={{ alignSelf: 'flex-end' }}
                                />
                            )}
                        </>
                    </Stack>
                )}
            </SchoolMemberListContainer>
        );
    };
    if (!user)
        return (
            <Stack justifyContent='center' alignItems='center' p={8}>
                <CircularProgress size={40} />
            </Stack>
        );
    return (
        <>
            <SchoolMembersListsContainer>
                {renderMemberList(0)}
                {renderMemberList(1)}
                <AddMembersModal
                    activeForSchool={showAddParticipantModalForSchool}
                    onClose={(addedUsers) => {
                        if (protopractice.isFinished) return;
                        if (addedUsers !== undefined && addedUsers.length > 0)
                            setMembers((prevMembers) => [...prevMembers, ...addedUsers]);
                        toggleAddParticipantModal(undefined);
                    }}
                    protopractice={protopractice}
                    options={getUserOptions()}
                />
            </SchoolMembersListsContainer>
            {!isPupilAccount(user) && (
                <EditGroupAccountsModal
                    isOpen={showEditGroupAccountsModalForSchool == schools[0]}
                    close={onCloseGroupAccountsModal}
                    schoolId={schools[0].id}
                    protopracticeId={protopractice.documentId}
                    currentAccounts={getGroupAccountsForSchool(schools[0])}
                />
            )}
            {!isPupilAccount(user) && (
                <EditGroupAccountsModal
                    isOpen={showEditGroupAccountsModalForSchool == schools[1]}
                    close={onCloseGroupAccountsModal}
                    schoolId={schools[1].id}
                    protopracticeId={protopractice.documentId}
                    currentAccounts={getGroupAccountsForSchool(schools[1])}
                />
            )}
        </>
    );
};

export { MemberList };
