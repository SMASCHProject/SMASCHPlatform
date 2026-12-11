import styled from '@emotion/styled';
import { Stack } from '@mui/material';
import { Body2 } from '../../../styles';

const PlaceholderCircle = styled(Stack)`
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    border-radius: 50%;
    background-color: ${({ theme }) => theme.colors.surfaceContainerHigh};
    justify-content: center;
    align-items: center;
    > svg {
        color: ${({ theme }) => theme.colors.onSurfaceSecondary};
    }
`;

const PronounsText = styled(Body2)`
    color: ${({ theme }) => theme.colors.disabledText};
    overflow: hidden;
    position: relative;
    display: inline-block;
    text-overflow: ellipsis;
`;

export { PronounsText, PlaceholderCircle };
