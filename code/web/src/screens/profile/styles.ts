import styled from '@emotion/styled';
import { Box, Card } from '@mui/material';
import { shouldForwardProps } from '../../utils';
import { Breakpoint, isCompact, isExpanded } from '../../types';
import { Column } from '../../styles';

const ProfileMainContainer = styled(Box, shouldForwardProps)<{ breakpoint: Breakpoint }>`
    display: flex;
    flex-direction: ${({ breakpoint }) => (isExpanded(breakpoint) ? 'row' : 'column')};
    gap: ${({ theme }) => theme.spacing(3)};
    align-items: flex-start;
`;

const ProfileLeftContainer = styled(Column, shouldForwardProps)`
    gap: ${({ theme }) => theme.spacing(3)};
    flex: 1;
`;

const ProfileRightContainer = styled(Box, shouldForwardProps)<{ breakpoint: Breakpoint }>`
    width: ${({ breakpoint }) => (isExpanded(breakpoint) ? '32%' : '100%')};
`;

const ProfileContent = styled(Card, shouldForwardProps)<{ breakpoint: Breakpoint }>`
    border-radius: ${({ breakpoint, theme }) =>
        isCompact(breakpoint) ? '0px' : theme.spacing(1.5)};
    padding: ${({ theme }) => theme.spacing(4)};
`;

export { ProfileMainContainer, ProfileLeftContainer, ProfileRightContainer, ProfileContent };
