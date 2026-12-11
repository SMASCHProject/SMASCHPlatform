import styled from '@emotion/styled';
import { Breakpoint, isExpanded, isMedium } from '../../../types';
import { shouldForwardProps } from '../../../utils';
import { Row } from '../../../styles';
import { Group } from '@mui/icons-material';

// `component` has to be in the type explicitly: styled() loses MUI's overridable generic, but the
// prop is evaluated at runtime. Needed for the banner landmark in MainAppHeader.tsx.
type HeaderContainerProps = {
    breakpoint: Breakpoint;
    component?: React.ElementType;
};

const HeaderContainer = styled(
    Row,
    shouldForwardProps
)<HeaderContainerProps>(({ breakpoint, theme }) => ({
    alignItems: 'center',
    position: 'sticky',
    height: '80px',
    width: '100%',
    top: 0,
    paddingRight: theme.spacing(isExpanded(breakpoint) ? 3 : 2),
    paddingLeft: isExpanded(breakpoint)
        ? 0 // Expanded
        : isMedium(breakpoint)
          ? theme.spacing(3) // Medium
          : theme.spacing(2), // Compact
    zIndex: theme.zIndex.mobileStepper,
    backgroundColor: theme.colors.surfaceContainer
}));

const GroupMenuIcon = styled(Group)`
    border-radius: 50%;
    background-color: ${({ theme }) => theme.colors.secondaryLight};
    padding: ${({ theme }) => theme.spacing(1)};
    height: 40px;
    width: 40px;
`;

export { HeaderContainer, GroupMenuIcon };
