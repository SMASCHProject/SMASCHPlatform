'use client';

import { useTheme } from '@emotion/react';
import { Check, Language, Translate } from '@mui/icons-material';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { locales } from '../../../dictionaries';
import { useBreakpoint, useLocale } from '../../../hooks';
import { H6, Row } from '../../../styles';
import { isCompact, isExpanded } from '../../../types';
import { IconButton } from '../../buttons';
import { IconMenu } from '../../icon-menu/IconMenu';
import { AppIcon } from '../../svgs';
import { ProfileMenu } from './profilemenu/ProfileMenu';
import { HeaderContainer } from './styles';
import TranslateOptionsModal from './translate-options/TranslateOptionsModal';

interface Props {
    isMinimal: boolean;
}

function MainAppHeader({ isMinimal }: Props) {
    const breakpoint = useBreakpoint();
    const isCompactLayout = isCompact(breakpoint);
    const isExpandedLayout = isExpanded(breakpoint);
    const theme = useTheme();
    // Only mount ProfileMenu for a genuinely authenticated session. It signs out on an
    // 'unauthenticated' status, and signOut() reloads the page -- so mounting it for a
    // logged-out visitor on a public page (confirm, reset-password, privacy, imprint) causes
    // an infinite reload loop. Gating on the real NextAuth session is how tash solves this
    // (LandingpageHeader: `{isAuthenticated && <ProfileMenu />}`).
    const isAuthenticated = useSession().status === 'authenticated';
    const { locale, updateLocale } = useLocale();
    const t = useTranslations('language');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');

    const [modalOpen, setModalOpen] = useState<boolean>(false);

    const renderLogo = () => {
        return (
            <Row pl={1.5} py={1.25} gap={1}>
                <AppIcon />
                <H6 sx={{ color: theme.colors.onSurfaceSecondary }}>{'{SMA}SCH'}</H6>
            </Row>
        );
    };

    return (
        // A real banner landmark: HeaderContainer is a styled(Row) and would otherwise render a
        // role-less div. One banner per page needs no additional name.
        <HeaderContainer component='header' breakpoint={breakpoint} stretch>
            <Row width={'100%'} gap={3}>
                {isExpandedLayout && renderLogo()}
            </Row>

            {!isCompactLayout && (
                <Row>
                    {!isMinimal && (
                        <IconButton
                            aria-label={t_a11y('open_translation_options')}
                            icon={<Translate />}
                            onClick={() => setModalOpen(true)}
                        />
                    )}
                    <IconMenu
                        ariaLabel={t_a11y('language_menu')}
                        icon={<Language />}
                        items={locales.map((localeOption) => ({
                            text: t(localeOption),
                            onClick: () => updateLocale(localeOption),
                            endIcon: localeOption === locale ? <Check /> : undefined
                        }))}
                        menuProps={{ anchorOrigin: { vertical: 46, horizontal: -158 } }}
                    />
                    {!isMinimal && isAuthenticated && <ProfileMenu />}
                </Row>
            )}
            <TranslateOptionsModal
                isOpen={modalOpen}
                close={() => {
                    setModalOpen(false);
                }}
            />
        </HeaderContainer>
    );
}

export { MainAppHeader };
