import styled from '@emotion/styled';
import { Box } from '@mui/material';
import { H2, DisplaySmall, HeadlineMedium } from '../../styles';
import { shouldForwardProps } from '../../utils';
import { Breakpoint, isCompact, isMedium } from '../../types';
import { HeaderType } from './ContentHeader';

export const ContentHeaderContainer = styled(Box, shouldForwardProps)<{
    breakpoint: Breakpoint;
    headerType: HeaderType;
    isScrolled?: boolean;
}>`
    min-height: ${({ breakpoint, headerType, isScrolled }) =>
        headerHeight(breakpoint, headerType, isScrolled)};
    display: flex;
    flex-direction: column;
    align-items: start;
    justify-content: flex-end;
    position: ${({ isScrolled }) => isScrolled !== undefined && 'sticky'};
    top: ${({ isScrolled }) => isScrolled && '80px'};
    background: ${({ isScrolled, theme }) => isScrolled && theme.colors.surfaceContainer};
    padding-bottom: ${({ isScrolled, theme }) => isScrolled && theme.spacing(3)};
    z-index: ${({ isScrolled }) => isScrolled && '3'};
`;

function headerHeight(
    breakpoint: Breakpoint,
    headerType: HeaderType,
    isScrolled?: boolean
): string {
    if (isCompact(breakpoint)) {
        return '48px';
    } else if (isMedium(breakpoint)) {
        return '80px';
    } else {
        return headerType === HeaderType.MAIN_PAGE && !isScrolled ? '144px' : '108px';
    }
}

export const ContentHeaderTitleBig = styled(H2)`
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: normal;
    color: ${({ theme }) => theme.colors.onBackground};
`;

export const ContentHeaderTitleMedium = styled(DisplaySmall)`
    color: ${({ theme }) => theme.colors.onBackground};
`;

export const ContentHeaderTitleSmall = styled(HeadlineMedium)`
    color: ${({ theme }) => theme.colors.onBackground};
`;
