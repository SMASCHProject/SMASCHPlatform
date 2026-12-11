import styled from '@emotion/styled';
import { CardProps } from '@mui/material';
import { shouldForwardProps } from '../../../utils';
import { Breakpoint, isCompact } from '../../../types';
import { ContactCard } from '../../../components';
import { Center } from '../../../styles';

interface TileCardProps extends CardProps {
    sharpCorners: boolean;
    breakpoint: Breakpoint;
}

const ServiceScreenTileContainer = styled(ContactCard, shouldForwardProps)<TileCardProps>`
    border-radius: ${({ sharpCorners }) => (sharpCorners ? '0' : '12px')};
    padding: ${({ theme, breakpoint }) => theme.spacing(isCompact(breakpoint) ? 2 : 3)};
    width: 100%;
`;

const AvatarContainer = styled(Center)`
    background-color: ${({ theme }) => theme.colors.surfaceContainer};
    width: 120px;
    height: 120px;
    border-radius: 50%;
`;

export { ServiceScreenTileContainer, AvatarContainer };
