import styled from '@emotion/styled';
import { Link, Typography } from '@mui/material';
import { shouldForwardProps, type WithComponent } from '../utils';

/*
 * All typography components allow `component` (see WithComponent in utils/shouldForwardProps).
 * The heading level deliberately belongs at the call site and not in the component: the same font
 * size is a different level depending on where it is used -- H6 is an h2 on an overview page and
 * an h3 on a detail page. Without `component` it stays at MUI's default `<p>`.
 */

const H2 = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-size: 60px;
    font-weight: 350;
    letter-spacing: -0.25px;
    line-height: 80px;
`;

const H4 = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-size: 34px;
    font-weight: 500;
    line-height: 48px;
`;

const H5 = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-size: 24px;
    font-weight: 500;
    line-height: 32px;
`;

const EllipsedH5 = styled(H5)`
    overflow: hidden;
    position: relative;
    display: inline-block;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

const H6 = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-size: 20px;
    font-weight: 500;
    line-height: 32px;
`;

const H6Bold = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-size: 20px;
    font-weight: 700;
    line-height: 32px;
`;

const DisplaySmall = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 500;
    font-size: 36px;
    line-height: 44px;
`;

const HeadlineLarge = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 500;
    font-size: 32px;
    line-height: 40px;
`;

const HeadlineMedium = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 500;
    font-size: 28px;
    line-height: 36px;
`;

const TitleMedium = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 600;
    font-size: 18px;
    line-height: 24px;
    letter-spacing: 0.15px;
`;

const ModalText = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 400;
    font-size: 16px;
    line-height: 24px;
    letter-spacing: 0.25px;
`;

const LabelLarge = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 500;
    font-size: 14px;
    line-height: 20px;
    text-decoration: none;
    letter-spacing: 0.1px;
`;

const LabelLargeLink = styled(Link, shouldForwardProps)<{ color?: string }>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 500;
    font-size: 14px;
    line-height: 20px;
    text-decoration: none;
    letter-spacing: 0.1px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: ${({ theme, color }) => color ?? theme.colors.onSurface};
`;

const LabelMedium = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 500;
    font-size: 12px;
    line-height: 16px;
    letter-spacing: 0.5px;
`;

const LabelSmall = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 500;
    font-size: 11px;
    line-height: 16px;
    letter-spacing: 0.5px;
`;

const Body1 = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 500;
    font-size: 16px;
    line-height: 24px;
    letter-spacing: 0.5px;
`;

const Body1Bold = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 600;
    font-size: 16px;
    line-height: 24px;
    letter-spacing: 0.5px;
`;

const Body1Link = styled(Link, shouldForwardProps)<{ withUnderline?: boolean }>`
    text-decoration: ${({ withUnderline }) => (withUnderline ? 'underline' : 'none')};
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 500;
    font-size: 16px;
    line-height: 24px;
    letter-spacing: 0.5px;
`;

const Body2 = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-size: 14px;
    line-height: 20px;
    text-transform: none;
    letter-spacing: 0.25px;
    line-height: 20px;
`;
const Body2Bold = styled(Typography)<WithComponent>`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 600;
    font-size: 14px;
    line-height: 20px;
    text-transform: none;
    letter-spacing: 0.25px;
    line-height: 20px;
`;

const ButtonLabel = styled(Body2)`
    font-weight: 600;
`;

const Body2Link = styled(Link, shouldForwardProps)<{ withUnderline?: boolean }>`
    text-decoration: ${({ withUnderline }) => (withUnderline ? 'underline' : 'none')};
    color: ${({ theme }) => theme.colors.primary};
    font-size: 14px;
    line-height: 20px;
    text-transform: none;
    letter-spacing: 0.25px;
`;

const Body3 = styled(Typography, shouldForwardProps)`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 500;
    font-size: 12px;
    line-height: 18px;
    letter-spacing: 0.4px;
`;

const Body3Link = styled(Link, shouldForwardProps)<{ withUnderline?: boolean }>`
    text-decoration: ${({ withUnderline }) => (withUnderline ? 'underline' : 'none')};
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-size: 12px;
    line-height: 16px;
    text-transform: none;
    letter-spacing: 0.4px;
`;

export {
    Body1,
    Body1Link,
    Body1Bold,
    Body2,
    Body2Bold,
    ButtonLabel,
    Body2Link,
    Body3,
    H2,
    H4,
    H5,
    H6,
    H6Bold,
    EllipsedH5,
    DisplaySmall,
    HeadlineLarge,
    HeadlineMedium,
    LabelLarge,
    LabelLargeLink,
    LabelMedium,
    LabelSmall,
    TitleMedium,
    Body3Link,
    ModalText
};
