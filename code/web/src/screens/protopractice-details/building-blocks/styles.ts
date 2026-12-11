import styled from '@emotion/styled';
import { Box, Stack } from '@mui/material';
import { CircleOutlined } from '@mui/icons-material';
import { shouldForwardProps } from '../../../utils';
import { smallDrawerWidth } from '../../../../constants';

const BuildingBlockWrapper = styled(Stack, shouldForwardProps)`
    width: 100%;
    height: 100%;
    gap: ${({ theme }) => theme.spacing(2)};
`;

const SplitView = styled(Stack, shouldForwardProps)<{ isExpanded?: boolean }>`
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.spacing(2)};
`;

const BoardContainer = styled(Stack)`
    box-sizing: border-box;
    padding: ${({ theme }) => theme.spacing(2)};
    gap: ${({ theme }) => theme.spacing(2)};
`;

const SharedContainer = styled(BoardContainer)`
    background-color: ${({ theme }) => theme.colors.teal50};
`;

const SplitContainerLeft = styled(BoardContainer)`
    background-color: ${({ theme }) => theme.colors.secondaryLight};
    flex: 1 1 400px;
    min-width: 0;
`;

const SplitContainerRight = styled(BoardContainer)`
    background-color: ${({ theme }) => theme.colors.primaryLight};
    flex: 1 1 400px;
    min-width: 0;
`;

const TimelineDot = styled(CircleOutlined)`
    height: 18px;
    width: 18px;
    color: ${({ theme }) => theme.colors.onSurfaceDim};
`;

const TimelineDivider = styled(Box)`
    height: 23px;
    width: 2px;
    background-color: ${({ theme }) => theme.colors.onSurfaceDim};
`;

const TimelineColumn = styled(Stack)`
    height: 100%;
    justify-content: space-between;
`;

const BuildingBlockIntroductionContainer = styled(Stack)`
    > p {
        > img {
            max-width: ${({}) =>
                `calc(100vw - 2 * 8px - 2 * 16px - 2 * 24px - ${smallDrawerWidth}px)`}; // 8px padding, 16px margin, 24px margin + drawer
        }
    }
`;

const AccordionContainer = styled(Stack)`
    border: 1px solid ${({ theme }) => theme.colors.disabled};
    border-radius: 4px;
    cursor: pointer;
`;

const UploadArea = styled(Stack)`
    width: 100%;
    border-radius: 4px;
    border: 1px dashed rgba(0, 0, 0, 0.23);
    padding: 24px 16px;
    align-items: center;
    justify-content: center;
`;

export {
    BuildingBlockWrapper,
    SharedContainer,
    SplitView,
    SplitContainerLeft,
    SplitContainerRight,
    TimelineDot,
    TimelineDivider,
    TimelineColumn,
    BuildingBlockIntroductionContainer,
    AccordionContainer,
    UploadArea
};
