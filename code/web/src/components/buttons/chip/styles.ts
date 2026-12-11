import styled from '@emotion/styled';
import { shouldForwardProps } from '../../../utils';
import { Chip } from '@mui/material';

const ChipContainer = styled(Chip, shouldForwardProps)`
    border-radius: 48;
    background-color: ${({ theme }) => theme.colors.surface};
    border: ${({ theme }) => `1px solid ${theme.colors.outline}`};
    color: ${({ theme }) => theme.colors.onSecondaryContainer};
    padding-left: ${({ theme }) => theme.spacing(0.5)};
    padding-right: ${({ theme }) => theme.spacing(0.5)};
`;

export { ChipContainer };
