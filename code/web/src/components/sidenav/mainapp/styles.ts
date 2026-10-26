import styled from '@emotion/styled';
import { Stack } from '@mui/material';
import { shouldForwardProps } from '../../../utils';

const MenuItemStack = styled(Stack, shouldForwardProps)<{ isPermanent: boolean }>`
    & > :last-child {
        margin-top: auto;
    }
`;

export { MenuItemStack };
