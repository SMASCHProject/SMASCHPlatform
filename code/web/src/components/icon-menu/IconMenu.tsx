'use client';

import { useState } from 'react';
import Menu, { MenuProps } from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { Box, BoxProps, ListItemIcon, ListItemText } from '@mui/material';
import { MoreVert } from '@mui/icons-material';
import { IconButton } from '../buttons';
import { useTheme, useToggle } from '../../hooks';

export type MenuItem = {
    icon?: React.ReactElement;
    text: string;
    onClick: () => void;
    color?: string;
    endIcon?: React.ReactElement;
};

interface Props extends BoxProps {
    items: MenuItem[];
    icon?: React.ReactElement;
    iconColor?: string;
    menuProps?: Partial<MenuProps>;
    itemWidth?: number;
    /**
     * Accessible name of the menu button. Mandatory as with Dropdown, because the button shows
     * nothing but an icon and would otherwise be announced as "button" with no further detail
     * (WCAG 4.1.2). The three usages mean different things -- comment, protopractice and language
     * menu -- so a shared default name would be wrong in at least two places.
     */
    ariaLabel: string;
}

const IconMenu = ({
    items,
    icon,
    iconColor,
    menuProps,
    itemWidth,
    ariaLabel,
    ...boxProps
}: Props) => {
    const { colors } = useTheme();
    const [showMenu, toggleMenu] = useToggle();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    const onButtonClick = (e: React.MouseEvent<HTMLElement>) => {
        e.stopPropagation();
        toggleMenu();
        setAnchorEl(e.currentTarget);
    };

    const onCloseMenu = (e: React.MouseEvent<HTMLElement>) => {
        e.stopPropagation();
        toggleMenu(false);
        setAnchorEl(null);
    };

    if (items.length !== 0) {
        return (
            <Box data-testid='icon-menu' {...boxProps}>
                <Box
                    sx={
                        !!anchorEl
                            ? { backgroundColor: colors.secondaryLight, borderRadius: '50%' }
                            : undefined
                    }
                >
                    <IconButton
                        data-testid='menu-button'
                        aria-label={ariaLabel}
                        aria-haspopup='menu'
                        aria-expanded={showMenu}
                        icon={icon ?? <MoreVert style={{ color: iconColor }} />}
                        onClick={onButtonClick}
                    />
                </Box>
                <Menu
                    data-testid='menu'
                    anchorEl={anchorEl}
                    open={showMenu}
                    onClose={onCloseMenu}
                    anchorOrigin={{
                        vertical: 'top',
                        horizontal: 'left'
                    }}
                    transformOrigin={{
                        vertical: 'top',
                        horizontal: 'left'
                    }}
                    {...menuProps}
                >
                    {items.map(({ icon, endIcon, text, onClick, color }, i) => (
                        <MenuItem
                            key={i}
                            onClick={(e) => {
                                e.stopPropagation();
                                onClick();
                                onCloseMenu(e);
                            }}
                            sx={{ color, width: itemWidth ?? 200 }}
                        >
                            {icon && <ListItemIcon sx={{ color: color }}>{icon}</ListItemIcon>}
                            <ListItemText color={color}>{text}</ListItemText>
                            {endIcon && <ListItemIcon sx={{ color }}>{endIcon}</ListItemIcon>}
                        </MenuItem>
                    ))}
                </Menu>
            </Box>
        );
    } else return <></>;
};

export { IconMenu };
