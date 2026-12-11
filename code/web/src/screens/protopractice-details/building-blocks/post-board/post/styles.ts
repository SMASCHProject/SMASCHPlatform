import styled from '@emotion/styled';
import { Box, Card, Stack } from '@mui/material';
import Image from 'next/image';
import ReactPlayer from 'react-player';
import { Body1, Body1Bold, Body3, LabelLarge, Row } from '../../../../../styles';
import { Breakpoint, isCompact } from '../../../../../types';
import { shouldForwardProps } from '../../../../../utils';

const PostContainer = styled(Card, shouldForwardProps)<{
    breakpoint: Breakpoint;
}>`
    gap: ${({ theme }) => theme.spacing(2)};
    border-radius: ${({ breakpoint, theme }) => (isCompact(breakpoint) ? 0 : theme.spacing(0.5))};
    padding: ${({ theme, breakpoint }) =>
        isCompact(breakpoint) ? theme.spacing(2) : theme.spacing(3)};
    position: relative;
    box-shadow: 0px 2px 6px 0px rgba(0, 0, 0, 0.4);
    height: auto;
    overflow-y: scroll;
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* Internet Explorer 10+ */

    .container::-webkit-scrollbar {
        /* WebKit */
        width: 0;
        height: 0;
    }
`;

const PostTitle = styled(Body1Bold, shouldForwardProps)`
    color: ${({ theme }) => theme.colors.onSurfaceSecondary};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

const PostText = styled(Body1, shouldForwardProps)`
    color: ${({ theme }) => theme.colors.onSurfaceSecondary};
    white-space: pre-line;
`;

const FullSizeImageFrame = styled(Box, shouldForwardProps)`
    display: flex;
    justify-content: center;
    align-items: center;
`;

const FullSizeImageContainer = styled(Box)`
    position: relative;
`;

const FullSizeImage = styled(Image)`
    object-fit: cover;
    border-radius: 4px;
`;

const Gallery = styled(Box, shouldForwardProps)`
    position: relative;
`;

const ArrowContainer = styled(Box, shouldForwardProps)<{ arrow: 'left' | 'right' }>`
    position: absolute;
    display: flex;
    justify-content: center;
    height: 100%;
    top: 0;
    right: ${({ arrow }) => (arrow === 'right' ? 0 : 'auto')};
    left: ${({ arrow }) => (arrow === 'left' ? 0 : 'auto')};
    background-color: ${({ theme }) => theme.colors.surface};
`;

const ImagesList = styled(Row)`
    gap: ${({ theme }) => theme.spacing(2)};
    overflow: hidden;
    -webkit-transition: all 0.5s ease-in-out;
    transition: all 0.5s ease-in-out;
`;

/*
 * Renders as a button: picking a thumbnail switches the main view, which used to be an onClick on
 * a div and therefore unreachable by keyboard. The reset below undoes the browser's button
 * chrome so the appearance is unchanged.
 */
const GalleryItem = styled(Box, shouldForwardProps)<{
    isSelected: boolean;
    // Both have to be declared: styled() loses MUI's overridable generic, so neither `component`
    // nor the button's own attributes survive in the type -- they are evaluated at runtime.
    component?: React.ElementType;
    type?: 'button' | 'submit' | 'reset';
}>`
    opacity: ${({ isSelected }) => (isSelected ? 1 : 0.5)};
    display: flex;
    align-items: center;
    padding: 0;
    border: none;
    background: none;
    cursor: pointer;
    font: inherit;
    color: inherit;
`;

const GalleryImage = styled(Image)`
    object-fit: cover;
    border-radius: 4px;
`;

const GalleryVideo = styled(ReactPlayer)`
    pointer-events: none;
    .react-player__preview {
        border-radius: 4px;
        border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
    }
`;

const PlayVideoButton = styled('button')`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64px;
    height: 64px;
    padding: 0;
    border: none;
    border-radius: 64px;
    cursor: pointer;
    background: radial-gradient(rgb(0, 0, 0, 0.3), rgba(0, 0, 0, 0) 60%);

    &::before {
        content: '';
        border-style: solid;
        border-width: 16px 0 16px 26px;
        border-color: transparent transparent transparent white;
        margin-left: 7px;
    }
`;

const AuthorName = styled(Body1, shouldForwardProps)`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

const TimeDistance = styled(Body3, shouldForwardProps)`
    overflow: hidden;
    text-overflow: ellipsis;
`;

const CreatePostCard = styled(Card, shouldForwardProps)<{
    breakpoint: Breakpoint;
}>`
    height: fit-content;
    padding: 8px 16px 8px 16px;
    border-radius: ${({ breakpoint, theme }) => (isCompact(breakpoint) ? 0 : theme.spacing(0.5))};
    // box-shadow: 0px 2px 6px 0px rgba(0, 0, 0, 0.4); -> check with design whether it really should have none

    overflow-y: scroll;
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* Internet Explorer 10+ */

    .container::-webkit-scrollbar {
        /* WebKit */
        width: 0;
        height: 0;
    }
`;

export {
    ArrowContainer,
    AuthorName,
    CreatePostCard,
    FullSizeImage,
    FullSizeImageContainer,
    FullSizeImageFrame,
    Gallery,
    GalleryImage,
    GalleryItem,
    GalleryVideo,
    ImagesList,
    PlayVideoButton,
    PostContainer,
    PostText,
    PostTitle,
    TimeDistance
};
