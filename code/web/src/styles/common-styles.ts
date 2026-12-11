import type { CSSObject } from '@emotion/react';
import styled from '@emotion/styled';
import { Box, Grid2, Stack } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import Link from 'next/link';
import { shouldForwardProps } from '../utils';

const Center = styled(Box)`
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
`;

const Row = styled(Box, shouldForwardProps)<{ stretch?: boolean; center?: boolean }>`
    display: flex;
    flex-direction: row;
    justify-content: ${({ stretch }) => (stretch ? 'space-between' : 'flex-start')};
    align-items: center;
`;

const Column = styled(Box, shouldForwardProps)`
    display: flex;
    flex-direction: column;
`;

const GridRow = styled(Grid2)`
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
`;

const WrapContainer = styled(Box)`
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
`;

const StretchContainer = styled(Box)`
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: stretch;
`;

/**
 * Makes a whole card clickable without turning the card itself into a click target.
 *
 * Belongs inside the card's heading: `<CardTitle><LinkOverlay href=...>{title}</LinkOverlay>`.
 * The `::after` covers the entire card -- which therefore needs `position: relative`.
 *
 * This gives the card exactly one tab stop whose accessible name is the card title (rather than
 * the card's entire content, as it would be for a card rendered as a <button>), and it keeps the
 * heading -- a <button> is not allowed to contain a heading.
 */
const LinkOverlay = styled(Link)`
    text-decoration: none;
    color: inherit;

    &::after {
        content: '';
        position: absolute;
        inset: 0;
        z-index: 1;
    }

    &:hover {
        text-decoration: none;
    }
`;

/**
 * Text that exists for screen readers only -- visually removed, but kept in the accessibility
 * tree. Not `display: none` or `visibility: hidden`: both would take the text away from screen
 * readers as well.
 *
 * As a live region (`aria-live='polite'`) what gets announced is the **content change**, not the
 * element itself. The region must therefore already be in the DOM before the change -- if it is
 * mounted together with its text, it announces nothing.
 */
// MUI types visuallyHidden as CSSProperties, Emotion expects CSSObject -- the same rules,
// just a different type name.
const ScreenReaderOnly = styled.span(visuallyHidden as CSSObject);

export {
    Center,
    Column,
    Row,
    GridRow,
    LinkOverlay,
    ScreenReaderOnly,
    WrapContainer,
    StretchContainer
};
