import styled from '@emotion/styled';
import { Box, Card } from '@mui/material';
import { shouldForwardProps } from '../../../utils';
import SchoolIcon from '@mui/icons-material/School';
import GroupIcon from '@mui/icons-material/Group';

export const ItemContainer = styled(Box, shouldForwardProps)`
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${({ theme }) => theme.spacing(2)};
    padding: ${({ theme }) => theme.spacing(2)};
`;

export const LoginTypeCard = styled(Card)`
    background-color: ${({ theme }) => theme.colors.surfaceContainer};
    width: 100%;
    height: 100%;
    cursor: pointer;
    /* Positioning context for the LinkOverlay in the tile title, which covers the whole tile. */
    position: relative;
`;
export const SchoolIcon48 = styled(SchoolIcon)`
    height: 48px;
    width: 48px;
    color: ${({ theme }) => theme.colors.onSurfaceSecondary};
`;

export const GroupIcon48 = styled(GroupIcon)`
    height: 48px;
    width: 48px;
    color: ${({ theme }) => theme.colors.onSurfaceSecondary};
`;
