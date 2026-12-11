import styled from '@emotion/styled';
import { Body1, Column } from '../../styles';
import { shouldForwardProps } from '../../utils';
import { Box } from '@mui/material';

const CommentContainer = styled(Column, shouldForwardProps)<{
    isLastEntry: boolean;
}>`
    border-bottom: ${({ theme, isLastEntry }) =>
        isLastEntry ? 'none' : `${theme.colors.disabled} 1px solid`};
    padding-top: ${({ theme }) => theme.spacing(1)};
    padding-bottom: ${({ theme }) => theme.spacing(1)};
    gap: ${({ theme }) => theme.spacing(2)};
`;

const CommentRow = styled(Box, shouldForwardProps)<{ canEdit: boolean; isExpanded?: boolean }>`
    display: grid;
    grid-template-columns: ${({ canEdit }) => (canEdit ? '144px 3fr 1fr' : '144px 3fr')};
    align-items: center;
    gap: ${({ theme, isExpanded }) => (isExpanded ? theme.spacing(2) : theme.spacing(1))};
    border-radius: 4px;
    :target {
        background-color: ${({ theme }) => theme.colors.surfaceContainer};
    }
`;

const DeletedComment = styled(Body1, shouldForwardProps)`
    font-style: italic;
    color: ${({ theme }) => theme.colors.disabled};
`;

export { CommentContainer, CommentRow, DeletedComment };
