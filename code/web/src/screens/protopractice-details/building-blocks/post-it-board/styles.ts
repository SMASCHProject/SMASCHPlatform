import styled from '@emotion/styled';
import { Input, Stack } from '@mui/material';
import { Body3, Row } from '../../../../styles';
import { shouldForwardProps } from '../../../../utils';

const StickyNoteContainer = styled(Stack)`
    background-color: ${({ theme }) => theme.colors.surface};
    width: 180px;
    height: 160px;
    max-width: 180px;
    min-height: 160px;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
`;

const ImagePickerContainer = styled(Stack)`
    background-color: ${({ theme }) => theme.colors.surface};
    width: 180px;
    height: 160px;
    max-width: 180px;
    min-height: 160px;
    flex-direction: column;
    padding: 16px 16px 16px 16px;
    justify-content: center;
    align-items: center;
    overflow: hidden;
`;

const InnerImagePicker = styled(Stack, shouldForwardProps)<{ disabled?: boolean }>`
    justify-content: center;
    text-align: center;
    flex-direction: column;
    align-items: center;
    border: 1px dashed rgba(0, 0, 0, 0.23);
    border-radius: 4px;
    padding: ${({ theme }) => theme.spacing(1)};
    cursor: ${({ disabled }) => (disabled ? 'auto' : 'pointer')};
    gap: ${({ theme }) => theme.spacing(1)};
`;

const StickyNoteControls = styled(Row)`
    margin: ${({ theme }) => theme.spacing(0.5)};
    svg {
        color: ${({ theme }) => theme.colors.onSurfaceSecondary};
        width: 16px;
        height: 16px;
    }
`;

const StickyNoteInput = styled(Input)`
    width: 100%;
    font-size: 12px;
    font-weight: 400;
    overflow: hidden;
    padding: ${({ theme }) => theme.spacing(2)};
    > textarea {
        overflow: hidden;
    }
`;

const StickyNoteText = styled(Body3, shouldForwardProps)`
    width: 180px;
    height: 124px;
    padding: 16px 16px 0px 16px;
    word-break: break-word;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: wrap;
    display: -webkit-box;
    -webkit-line-clamp: 6;
    -webkit-box-orient: vertical;
`;

export {
    StickyNoteContainer,
    ImagePickerContainer,
    InnerImagePicker,
    StickyNoteControls,
    StickyNoteInput,
    StickyNoteText
};
