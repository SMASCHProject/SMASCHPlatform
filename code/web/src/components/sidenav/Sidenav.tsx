'use client';
import { useTheme } from '@emotion/react';
import { Menu } from '@mui/icons-material';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import { Drawer, Stack, StackProps } from '@mui/material';
import { useTranslations } from 'next-intl';
import React from 'react';
import { bigDrawerWidth, smallDrawerWidth } from '../../../constants';
import { IconButton } from '../buttons';
import { AppLogo } from '../svgs';
import { SidenavHeader } from './styles';

export type SidenavProps = {
    isPermanent: boolean;
    isOpen: boolean;
    toggleDrawer: (bool?: boolean) => void;
    children: React.ReactNode;
    additionalHeaderItems?: React.ReactNode;
    additionalHeaderProps?: StackProps;
};

const Sidenav: React.FC<SidenavProps> = ({
    isPermanent,
    isOpen,
    additionalHeaderItems,
    additionalHeaderProps,
    toggleDrawer,
    children
}) => {
    const { colors, spacing } = useTheme();
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const isDrawerOpen = isPermanent ? true : isOpen;

    return (
        <Drawer
            variant={'temporary'}
            hideBackdrop={!isOpen}
            anchor='left'
            open={isDrawerOpen}
            onClose={() => toggleDrawer(false)}
            sx={{
                width: isPermanent ? smallDrawerWidth : 0,
                height: '100%'
            }}
            slotProps={{
                paper: {
                    sx: {
                        backgroundColor: colors.surfaceContainer,
                        width: isOpen ? 'auto' : smallDrawerWidth,
                        minWidth: isOpen ? bigDrawerWidth : 0,
                        maxWidth: '90vw',
                        borderWidth: 0
                    }
                }
            }}
            elevation={2}
            // Setting disableEnforceFocus to true is necessary. Otherwise some TextFields may not be focusable (e.g. Search in Searchbar).
            // Found this fix here https://github.com/mui/material-ui/issues/24032#issuecomment-755873514
            ModalProps={{ disableScrollLock: !isOpen, disableEnforceFocus: true }}
        >
            {/*
                A real navigation landmark: it lets screen reader users jump straight to the menu
                (and, via the main landmark, past it) instead of tabbing through every entry.
            */}
            <Stack
                component='nav'
                aria-label={t_a11y('main_navigation')}
                sx={{
                    width: '100%',
                    height: '100%',
                    py: 1.5,
                    px: 1.5
                }}
            >
                {
                    <SidenavHeader {...additionalHeaderProps} direction={'row'}>
                        <IconButton
                            style={{ padding: spacing(1.5) }}
                            onClick={() => toggleDrawer()}
                            // The button toggles both ways, so the name has to follow along --
                            // it used to always say "close the side navigation".
                            aria-label={
                                isOpen
                                    ? t_a11y('close_side_navigation')
                                    : t_a11y('open_side_navigation')
                            }
                            aria-expanded={isOpen}
                            icon={isOpen ? <MenuOpenIcon /> : <Menu />}
                        />
                        {isOpen && <AppLogo style={{ marginLeft: spacing(2) }} />}
                        {additionalHeaderItems}
                    </SidenavHeader>
                }
                {children}
            </Stack>
        </Drawer>
    );
};

export { Sidenav };
