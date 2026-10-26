import styled from '@emotion/styled';
import { Stack } from '@mui/material';
import { CameraAlt } from '@mui/icons-material';

const EmptyPicture = styled(Stack)`
    width: 120px;
    height: 120px;
    justify-content: center;
    align-items: center;
    background-color: ${({ theme }) => theme.colors.surfaceContainerHigh};
`;

const CameraIcon = styled(CameraAlt)`
    color: ${({ theme }) => theme.colors.onSurfaceSecondary};
    background-color: ${({ theme }) => theme.colors.surfaceContainer};
    padding: 16px;
    border-radius: 50%;
    height: 100%;
    width: 100%;
`;

export { EmptyPicture, CameraIcon };
