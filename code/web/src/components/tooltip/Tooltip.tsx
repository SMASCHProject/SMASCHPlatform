'use client';

import { Info } from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { IconButton } from '..';
import { useToggle } from '../../hooks';
import { Body2 } from '../../styles';
import { RichTooltip } from './styles';

type Props = {
    icon?: React.ReactNode;
    content: string;
};

const ToolTip = ({ icon, content }: Props) => {
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const [showTooltip, toggleTooltip] = useToggle();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    const onClick = (e: React.MouseEvent<HTMLElement>) => {
        e.stopPropagation();
        toggleTooltip();
        setAnchorEl(e.currentTarget);
    };

    return (
        <div data-testid='info-tooltip'>
            <IconButton
                data-testid='info-button'
                aria-label={t_a11y('show_info')}
                aria-expanded={showTooltip}
                icon={icon ?? <Info />}
                onClick={onClick}
            />
            {showTooltip ? (
                <RichTooltip
                    data-testid='tooltip-content'
                    anchorEl={anchorEl}
                    open={showTooltip}
                    onClose={() => toggleTooltip(false)}
                    anchorOrigin={{
                        vertical: 'top',
                        horizontal: 'left'
                    }}
                    transformOrigin={{
                        vertical: 'top',
                        horizontal: 'left'
                    }}
                >
                    <Body2 p={2} width={312}>
                        {content}
                    </Body2>
                </RichTooltip>
            ) : null}
        </div>
    );
};

export { ToolTip };
