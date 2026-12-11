'use client';

import React from 'react';
import { ButtonLabel, Row } from '../../../styles';
import { BigSideNavItemButton } from './styles';
import { ButtonProps } from '@mui/material';

interface Props extends ButtonProps {
    icon?: React.JSX.Element;
    selectedIcon?: React.JSX.Element;
    title: string;
    isSelected: boolean;
    handleOnClick: () => void;
}

export const BigSidenavItem = ({
    icon,
    selectedIcon,
    title,
    isSelected,
    handleOnClick,
    ...buttonProps
}: Props) => {
    const hasIcon = icon || (isSelected && selectedIcon);
    return (
        // aria-current marks the entry for the page currently shown -- visually that is the filled
        // icon and the colour, which a screen reader cannot convey.
        <BigSideNavItemButton
            isSelected={isSelected}
            aria-current={isSelected ? 'page' : undefined}
            onClick={handleOnClick}
            disableRipple
            disableFocusRipple
            disableTouchRipple
            {...buttonProps}
        >
            <Row mr={3} ml={hasIcon ? 1 : 3} gap={2}>
                {isSelected && selectedIcon ? selectedIcon : (icon ?? null)}
                <ButtonLabel>{title}</ButtonLabel>
            </Row>
        </BigSideNavItemButton>
    );
};
