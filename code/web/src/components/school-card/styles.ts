import { Card, Stack } from '@mui/material';
import Image from 'next/image';
import styled from '@emotion/styled';
import { shouldForwardProps, type WithComponent } from '../../utils';
import { Body2 } from '../../styles';

const SchoolCardContainer = styled(Card, shouldForwardProps)<WithComponent>`
    max-width: 560px;
    height: 480px;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    overflow: hidden;
    border-radius: ${({ theme }) => theme.spacing(0.5)};
    cursor: pointer;
    position: relative;
    border: 1px solid ${({ theme }) => theme.colors.disabled};
`;

const SchoolImage = styled(Image)`
    width: 100%;
    object-fit: cover;
`;

const EmptySchoolImage = styled(Stack)`
    width: 100%;
    height: 200px;
    justify-content: center;
    align-items: center;
    background-color: ${({ theme }) => theme.colors.surfaceContainerHigh};
    margin-bottom: ${({ theme }) => theme.spacing(1)};
    > svg {
        color: ${({ theme }) => theme.colors.onSurfaceSecondary};
        height: 80px;
        width: 80px;
    }
`;

const ClampedText = styled(Body2)`
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: normal;
`;

export { SchoolImage, EmptySchoolImage, SchoolCardContainer, ClampedText };
