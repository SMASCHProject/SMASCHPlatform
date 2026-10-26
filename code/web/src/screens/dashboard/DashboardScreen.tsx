'use client';

import { Stack } from '@mui/material';
import { Column, H2, H6, Row } from '../../styles';
import { useBreakpoint, useNavigateTo } from '../../hooks';
import { useTranslations } from 'next-intl';
import { isCompact, isExpanded } from '../../types';
import { User } from '../../types/User';
import { DashboardScreenIntroduction } from './intro-section/DashboardScreenIntroduction';
import { isPupilAccount } from '../../utils';
import { BackdropWrapper, DashboardLeftContainer } from './styles';
import { SchoolCard } from '../../components';
import { School } from '../../types/School';
import { Protopractice } from '../../types/Protopractice';
import { DashboardScreenProtopracticesSection } from './protopractices/DashboardScreenProtopracticesSection';
import { ROUTES } from '../../../constants';

interface Props {
    user: User;
    school: School;
    protopractices: Protopractice[];
}

export const DashboardScreen = ({ user, school, protopractices }: Props) => {
    const t = useTranslations('dashboard');
    const breakpoint = useBreakpoint();
    const navigateTo = useNavigateTo();
    const expanded = isExpanded(breakpoint);
    const compact = isCompact(breakpoint);

    if (isPupilAccount(user)) {
        navigateTo(ROUTES.Protopractices);
        return null;
    }

    const renderDashboardContent = () => (
        <>
            <DashboardLeftContainer isExpanded={expanded}>
                <DashboardScreenIntroduction />
                <BackdropWrapper p={2}>
                    <DashboardScreenProtopracticesSection protopractices={protopractices} />
                </BackdropWrapper>
            </DashboardLeftContainer>

            <Stack width={expanded ? '32%' : '100%'} minWidth={310} gap={2}>
                {/* Sits directly below the page title with no intermediate heading. */}
                <SchoolCard school={school} headingLevel={2} />
            </Stack>
        </>
    );

    return (
        <Stack p={compact ? 0 : 3} pb={3}>
            <Stack direction={'row'} gap={2} alignItems={'baseline'}>
                <H2 component='h1'>{t('title', { name: user.firstname })}</H2>
                <H6>{t('greeting')}</H6>
            </Stack>
            {expanded ? (
                <Row gap={3} mt={2} style={{ alignItems: 'flex-start' }}>
                    {renderDashboardContent()}
                </Row>
            ) : (
                <Column gap={2} mt={2}>
                    {renderDashboardContent()}
                </Column>
            )}
        </Stack>
    );
};
