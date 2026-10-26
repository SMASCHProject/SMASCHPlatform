import styled from '@emotion/styled';
import { Stack } from '@mui/material';
import { shouldForwardProps } from '../../utils';

const BackdropWrapper = styled(Stack, shouldForwardProps)`
    padding: ${({ theme }) => theme.spacing(2)};
    border-radius: 12px;
    background-color: ${({ theme }) => theme.colors.backdrop};
`;

const IntroContainer = styled(Stack, shouldForwardProps)`
    flex-direction: row;
    background-color: ${({ theme }) => theme.colors.surfaceContainer};
    align-items: flex-start;
    gap: ${({ theme }) => theme.spacing(2)};
    padding: ${({ theme }) => theme.spacing(2)};
`;

const IntroTextContainer = styled(Stack, shouldForwardProps)`
    flex-direction: row;
    align-items: flex-start;
    gap: ${({ theme }) => theme.spacing(1)};
`;

export { BackdropWrapper, IntroContainer, IntroTextContainer };
