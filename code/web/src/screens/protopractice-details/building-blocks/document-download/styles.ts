import styled from '@emotion/styled';
import type { AnchorHTMLAttributes, ElementType } from 'react';
import { Body1, Row } from '../../../../styles';

/*
 * The container renders as an anchor so the download is a real link. Both parts have to be in the
 * type explicitly: styled() loses MUI's overridable generic, so neither `component` nor the anchor
 * attributes survive -- even though they are evaluated at runtime.
 */
const DocumentDownloadContainer = styled(Row)<
    { component?: ElementType } & Pick<
        AnchorHTMLAttributes<HTMLAnchorElement>,
        'href' | 'download' | 'target' | 'rel'
    >
>`
    text-decoration: none;
    background-color: ${({ theme }) => theme.colors.surfaceSecondary};
    border-radius: 4px;
    max-width: 320px;
    padding-left: ${({ theme }) => theme.spacing(2)};
    padding-right: ${({ theme }) => theme.spacing(2)};
    padding-top: ${({ theme }) => theme.spacing(1)};
    padding-bottom: ${({ theme }) => theme.spacing(1)};
    gap: ${({ theme }) => theme.spacing(1)};
    color: ${({ theme }) => theme.colors.primary};
    cursor: pointer;
    > svg {
        color: ${({ theme }) => theme.colors.primary};
        height: 20px;
        width: 20px;
    }
`;

export const Filename = styled(Body1)`
    overflow: hidden;
    position: relative;
    display: inline-block;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 260px;
`;

export { DocumentDownloadContainer };
