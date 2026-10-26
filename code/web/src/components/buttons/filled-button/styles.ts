import styled from '@emotion/styled';
import { Button } from '@mui/material';
import { shouldForwardProps } from '../../../utils';
import { ButtonLabel } from '../../../styles';

const FilledButtonWrapper = styled(Button, shouldForwardProps)<{ isBig?: boolean }>`
    background-color: ${({ theme, disabled }) =>
        disabled ? theme.colors.disabled : theme.colors.primary};
    border-radius: 100px;
    padding: ${({ theme }) => `${theme.spacing(1.5)} ${theme.spacing(3)}`};
    height: ${({ isBig }) => (isBig ? '56px' : '40px')};
`;

const FilledButtonLabel = styled(ButtonLabel, shouldForwardProps)<{
    hasIcon?: boolean;
    isDisabled?: boolean;
}>`
    margin-left: ${({ hasIcon, theme }) => (hasIcon ? theme.spacing(1) : 0)};
    color: ${({ theme, isDisabled }) =>
        isDisabled ? theme.colors.disabledText : theme.colors.onPrimary};
`;

export { FilledButtonWrapper, FilledButtonLabel };
