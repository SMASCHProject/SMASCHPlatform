import styled from '@emotion/styled';
import { IconButton, Stack } from '@mui/material';
import { shouldForwardProps } from '../../../utils';

const SmallSidenavItemStack = styled(Stack, shouldForwardProps)<{ isSelected: boolean }>`
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    height: 56px;
    padding-left: ${({ theme }) => theme.spacing(0.5)};
    padding-right: ${({ theme }) => theme.spacing(0.5)};
    color: ${({ theme, isSelected }) =>
        isSelected ? theme.colors.onprimary : theme.colors.onSurfaceSecondary};
    cursor: pointer;
`;

const SmallSideNavItemButton = styled(IconButton, shouldForwardProps)<{ isSelected: boolean }>`
    padding: ${({ theme }) => theme.spacing(2)};
    color: ${({ theme, isSelected }) =>
        isSelected ? theme.colors.onPrimary : theme.colors.onSurfaceSecondary};
    background-color: ${({ isSelected, theme }) =>
        isSelected ? theme.colors.primary : 'transparent'};
    border-radius: 100px;
`;

export { SmallSidenavItemStack, SmallSideNavItemButton };
