import styled from '@emotion/styled';
import { Select } from '@mui/material';
import { shouldForwardProps } from '../../utils';

const DropdownSelect = styled(Select, shouldForwardProps)`
    width: fit-content;
    padding: 0;

    .MuiOutlinedInput-notchedOutline {
        border: none;
        font-size: 5px;
    }
    .MuiInputBase-input {
        padding: ${({ theme }) => theme.spacing(1)};
        font-size: 12px;
    }
`;

export { DropdownSelect };
