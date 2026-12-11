import styled from '@emotion/styled';
import Image, { ImageProps } from 'next/image';
import { shouldForwardProps } from '../../utils';
import { Stack } from '@mui/material';

export const ProfileImage = styled(Image, shouldForwardProps)<ImageProps>`
    border-radius: 50%;
`;

export const PlaceholderContainer = styled(Stack)<{ backgroundColor?: string; size?: number }>`
    justify-content: center;
    align-items: center;
    border-radius: 50%;
    padding: ${({ theme }) => theme.spacing(1)};
    background-color: ${({ backgroundColor }) => backgroundColor ?? 'transparent'};
    width: ${({ size }) => (size ? `${size}px` : '40px')};
    height: ${({ size }) => (size ? `${size}px` : '40px')};

    > svg {
        width: ${({ size }) => (size ? `${size * 0.65}px` : '40px')};
        height: ${({ size }) => (size ? `${size * 0.65}px` : '40px')};
        color: ${({ theme }) => theme.colors.onSurfaceSecondary};
    }
`;

export const PlaceholderCircle = styled(Stack)`
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    border-radius: 50%;
    background-color: ${({ theme }) => theme.colors.surfaceContainerHigh};
    justify-content: center;
    align-items: center;
`;
