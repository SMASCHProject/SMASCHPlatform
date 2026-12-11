import styled from '@emotion/styled';
import { Button } from '@mui/material';
import { shouldForwardProps } from '../../../utils';
import { ButtonLabel } from '../../../styles';

const TextButtonWrapper = styled(Button, shouldForwardProps)<{ themeColor?: string }>`
    padding-left: ${({ theme }) => theme.spacing(1.5)};
    padding-right: ${({ theme }) => theme.spacing(1.5)};
    height: 40px;
    color: ${({ theme, themeColor }) => (themeColor ? themeColor : theme.colors.primary)};

    > svg {
        color: ${({ theme, themeColor, disabled }) =>
            disabled ? theme.colors.disabledText : themeColor ? themeColor : theme.colors.primary};
        height: 18px;
        width: 18px;
    }
`;

const TextButtonLabel = styled(ButtonLabel, shouldForwardProps)<{
    hasIcon?: boolean;
    isDisabled?: boolean;
    themeColor?: string;
}>`
    margin-left: ${({ hasIcon, theme }) => (hasIcon ? theme.spacing(1) : 0)};
    color: ${({ theme, isDisabled, themeColor }) =>
        isDisabled ? theme.colors.disabledText : themeColor ? themeColor : theme.colors.primary};
`;

export { TextButtonWrapper, TextButtonLabel };
