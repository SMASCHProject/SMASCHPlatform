'use client';

import React from 'react';
import { SmallSideNavItemButton, SmallSidenavItemStack } from './styles';

type Props = {
    icon?: React.JSX.Element;
    selectedIcon?: React.JSX.Element;
    /**
     * Accessible name. Mandatory because the collapsed item shows nothing but an icon and would
     * otherwise be announced as an unnamed button. It is the same text the expanded variant shows,
     * so no separate translation is needed.
     */
    title: string;
    isSelected: boolean;
    handleOnClick: () => void;
};

/**
 * The click handler sits on the button, not on the surrounding stack. It used to be on the stack --
 * a role-less div -- so the button rendered inside it was focusable but triggered nothing of its
 * own; keyboard activation only worked because the click event bubbled up. The button covers
 * practically the whole stack, so the click target does not shrink noticeably.
 *
 * `aria-current` conveys the selected state. Sighted users can tell it from the filled icon and the
 * colour; without this, a screen reader announced every entry identically.
 */
export const SmallSidenavItem = ({
    icon,
    selectedIcon,
    title,
    isSelected,
    handleOnClick
}: Props) => {
    return (
        <SmallSidenavItemStack isSelected={isSelected}>
            <SmallSideNavItemButton
                isSelected={isSelected}
                onClick={handleOnClick}
                aria-label={title}
                aria-current={isSelected ? 'page' : undefined}
            >
                {isSelected && selectedIcon ? selectedIcon : (icon ?? null)}
            </SmallSideNavItemButton>
        </SmallSidenavItemStack>
    );
};
