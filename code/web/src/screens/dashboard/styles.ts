import styled from '@emotion/styled';
import { Stack } from '@mui/material';
import { shouldForwardProps } from '../../utils';

const DashboardLeftContainer = styled(Stack, shouldForwardProps)<{ isExpanded?: boolean }>`
    width: ${({ isExpanded }) => (isExpanded ? '68%' : '100%')};
    gap: ${({ theme }) => theme.spacing(2)};
    border-radius: 12px;
`;

const IntroContainer = styled(Stack, shouldForwardProps)`
    flex-direction: row;
    background-color: ${({ theme }) => theme.colors.surfaceContainer};
    align-items: flex-start;
    gap: ${({ theme }) => theme.spacing(2)};
    padding: ${({ theme }) => theme.spacing(2)};
    margin: ${({ theme }) => theme.spacing(2)};
`;

const IntroTextContainer = styled(Stack, shouldForwardProps)`
    flex-direction: row;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: ${({ theme }) => theme.spacing(1)};
`;

const BackdropWrapper = styled(Stack, shouldForwardProps)`
    border-radius: 12px;
    background-color: ${({ theme }) => theme.colors.backdrop};
`;

export { IntroContainer, IntroTextContainer, DashboardLeftContainer, BackdropWrapper };
