import styled from '@emotion/styled';
import { Button } from '@mui/material';
import { shouldForwardProps } from '../../../utils';
import { ButtonLabel } from '../../../styles';

const OutlinedButtonWrapper = styled(Button, shouldForwardProps)`
    border-radius: 100px;
    border: ${({ theme, disabled }) =>
        `1px solid ${disabled ? theme.colors.disabled : theme.colors.primary}`};
    padding: ${({ theme }) => `${theme.spacing(1.5)} ${theme.spacing(3)}`};
    height: 40px;
`;

const OutlinedButtonLabel = styled(ButtonLabel, shouldForwardProps)<{
    hasIcon?: boolean;
    isDisabled?: boolean;
    labelColor?: string;
}>`
    margin-left: ${({ hasIcon, theme }) => (hasIcon ? theme.spacing(1) : 0)};
    color: ${({ theme, isDisabled, labelColor }) =>
        isDisabled ? theme.colors.disabledText : (labelColor ?? theme.colors.primary)};
    display: inline-block;
    white-space: nowrap;
`;

export { OutlinedButtonWrapper, OutlinedButtonLabel };
