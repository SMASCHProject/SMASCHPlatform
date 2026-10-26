'use client';

import { useTheme } from '@emotion/react';
import { AccountCircle } from '@mui/icons-material';
import { Box, Menu, MenuItem, Skeleton, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import React, { useEffect, useId } from 'react';
import { logout } from '../../../../auth/logout';
import { useToggle } from '../../../../hooks';
import { useCustomNavigate } from '../../../../hooks/useCustomNavigate';
import { useCurrentUser } from '../../../../hooks/useUser';
import { Body1 } from '../../../../styles';
import { isPupilAccount } from '../../../../utils';
import { IconButton } from '../../../buttons';
import { ProfilePicture } from '../../../profile-picture/ProfilePicture';
import { ChangePasswordModal } from '../change-password/ChangePasswordModal';
import { GroupMenuIcon } from '../styles';

export function ProfileMenu() {
    const { user, status } = useCurrentUser();
    const theme = useTheme();
    const { navigateToUserProfile } = useCustomNavigate();
    const t = useTranslations('general');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const menuId = useId();

    const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(null);
    const [showChangePasswordModal, toggleShowChangePasswordModal] = useToggle();
    const isMenuOpen = Boolean(anchorElUser);

    useEffect(() => {
        if (status === 'unauthenticated') logout();
    }, [status]);

    if (status === 'loading') {
        return (
            <Stack spacing={1} direction='row' alignItems='center'>
                <Box position={'relative'}>
                    <IconButton
                        disabled
                        aria-busy
                        aria-label={t_a11y('open_user_menu')}
                        aria-haspopup='menu'
                        aria-expanded={false}
                        icon={
                            <Skeleton
                                animation='wave'
                                variant='circular'
                                width={40}
                                height={40}
                                style={{ padding: 1 }}
                            />
                        }
                        style={{ padding: '-4px' }}
                    />
                </Box>
            </Stack>
        );
    }

    // logout() is running — render nothing to avoid a flicker of the menu.
    if (status === 'unauthenticated') return null;

    // status === 'error' (CMS transient/unreachable) or 'authenticated'. In the error case the
    // user object is missing, but the menu stays reachable via a generic account icon instead of
    // a dead skeleton -- logging out must never depend on a successful user fetch.
    const isError = status === 'error';
    const isPupilAcc = !!user && isPupilAccount(user);

    function closeMenu() {
        setAnchorElUser(null);
    }

    function handleOpenUserMenu(event: React.MouseEvent<HTMLElement>) {
        setAnchorElUser(event.currentTarget);
    }

    function onClickMenuItem(callback: () => void) {
        closeMenu();
        callback();
    }

    const logoutItem = {
        title: t('logout'),
        callback: logout
    };

    const menuItems =
        isError || !user || isPupilAcc
            ? [logoutItem]
            : [
                  {
                      title: t('my_profile'),
                      callback: () => navigateToUserProfile(user.id)
                  },
                  {
                      title: t('change_pw'),
                      callback: toggleShowChangePasswordModal
                  },
                  logoutItem
              ];

    const menuIcon = isError ? (
        <AccountCircle sx={{ fontSize: 40 }} />
    ) : isPupilAcc ? (
        <GroupMenuIcon />
    ) : (
        <ProfilePicture
            size={40}
            imageUrl={user?.profilePicture?.url}
            backgroundColor={anchorElUser ? theme.colors.secondaryLight : undefined}
        />
    );

    return (
        <Stack spacing={1} direction='row' alignItems='center'>
            <Box position={'relative'}>
                <IconButton
                    onClick={handleOpenUserMenu}
                    icon={menuIcon}
                    aria-label={t_a11y('open_user_menu')}
                    aria-haspopup='menu'
                    aria-controls={isMenuOpen ? menuId : undefined}
                    aria-expanded={isMenuOpen}
                    style={{
                        padding: '-4px'
                    }}
                />
            </Box>
            <Menu
                id={menuId}
                anchorEl={anchorElUser}
                anchorOrigin={{
                    vertical: 54,
                    horizontal: 54
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right'
                }}
                open={isMenuOpen}
                onClose={closeMenu}
                slotProps={{
                    list: { 'aria-label': t_a11y('user_menu') }
                }}
            >
                {menuItems.map(({ title, callback }) => (
                    // No wrapper element between the menu <ul> and its <MenuItem>s: role="menu"
                    // requires menuitem-role children directly (WAI-ARIA aria-required-children).
                    <MenuItem key={title} onClick={() => onClickMenuItem(callback)}>
                        <Body1>{title}</Body1>
                    </MenuItem>
                ))}
            </Menu>

            <ChangePasswordModal
                isOpen={showChangePasswordModal}
                close={toggleShowChangePasswordModal}
            />
        </Stack>
    );
}
