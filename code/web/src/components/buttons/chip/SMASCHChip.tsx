'use client';
import { ChipProps } from '@mui/material';
import { ChipContainer } from './styles';

// No aria-label here: it would override the visible chip label for every chip in the app and
// thereby violate WCAG 2.5.3 (Label in Name). The visible text is the name.
const SMASCHChip = (props: ChipProps) => {
    return <ChipContainer {...props} />;
};

export { SMASCHChip };
