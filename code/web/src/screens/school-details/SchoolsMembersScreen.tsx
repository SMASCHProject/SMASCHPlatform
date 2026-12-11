'use client';

import { Stack } from '@mui/material';
import { ContentHeader } from '../../components';
import { useBreakpoint } from '../../hooks';
import { useTranslations } from 'next-intl';
import { isCompact, User } from '../../types';
import { School } from '../../types/School';
import { MemberSection } from './member-section/MemberSection';

type Props = {
    user: User;
    school: School;
};

export const SchoolMembersScreen = ({ user, school }: Props) => {
    const breakpoint = useBreakpoint();
    const t = useTranslations('general');

    return (
        <Stack ml={isCompact(breakpoint) ? 2 : 3} mr={isCompact(breakpoint) ? 4 : 3} gap={3} mb={5}>
            <ContentHeader hasBackButton title={t('members')} />
            <MemberSection user={user} members={school.members} isFullScreen />
        </Stack>
    );
};
