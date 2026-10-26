import styled from '@emotion/styled';
import { Row } from '../../styles';
import { Box } from '@mui/material';
import { shouldForwardProps, getFooterHeight } from '../../utils';
import { Breakpoint, getBreakpointValue, isCompact, isExpanded } from '../../types';

// `component` has to be in the type explicitly: styled(Box) loses MUI's overridable generic,
// but the prop is evaluated at runtime (and forwarded too, now that shouldForwardProps lets it
// through). Needed for the contentinfo landmark in Footer.tsx.
const FooterBox = styled(Row, shouldForwardProps)<{
    breakpoint: Breakpoint;
    component?: React.ElementType;
}>`
    height: ${({ breakpoint }) => getFooterHeight(breakpoint)};
    background-color: ${({ theme }) => theme.colors.surface};
    flex-direction: ${({ breakpoint }) => (isExpanded(breakpoint) ? 'row' : 'column')};
    gap: ${({ breakpoint, theme }) =>
        isCompact(breakpoint) ? theme.spacing(0) : theme.spacing(2)};
    padding: ${({ theme, breakpoint }) =>
        isExpanded(breakpoint) ? theme.spacing(3) : theme.spacing(0)};
    justify-content: ${({ breakpoint }) =>
        isCompact(breakpoint) ? 'flex-start' : 'space-between'};

    justify-self: flex-end;
`;

const FooterSection = styled(Box, shouldForwardProps)<{
    breakpoint: Breakpoint;
}>`
    display: flex;
    flex-direction: ${({ breakpoint }) => (isCompact(breakpoint) ? 'column' : 'row')};
    gap: ${({ breakpoint, theme }) =>
        isCompact(breakpoint) ? theme.spacing(2) : theme.spacing(5)};
    justify-content: space-between;
    align-items: center;
    width: ${({ breakpoint }) => (isExpanded(breakpoint) ? '' : '100%')};
    padding: ${({ theme, breakpoint }) =>
        getBreakpointValue(breakpoint, theme.spacing(2), theme.spacing(3), theme.spacing(0))};
`;

export { FooterBox, FooterSection };
