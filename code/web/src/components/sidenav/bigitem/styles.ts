import styled from '@emotion/styled';
import { Button } from '@mui/material';
import { shouldForwardProps } from '../../../utils';

const BigSideNavItemButton = styled(Button, shouldForwardProps)<{ isSelected: boolean }>`
    display: flex;
    justify-content: start;
    align-items: center;
    flex-direction: row;
    height: 56px;
    width: 100%;
    color: ${({ theme, isSelected }) =>
        isSelected ? theme.colors.onPrimary : theme.colors.onSurfaceSecondary};
    background-color: ${({ theme, isSelected }) =>
        isSelected ? theme.colors.primary : 'transparent'};
    border-radius: 100px;
`;

export { BigSideNavItemButton };
