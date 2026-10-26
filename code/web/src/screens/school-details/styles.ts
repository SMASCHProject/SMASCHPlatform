import styled from '@emotion/styled';
import { Card, Stack } from '@mui/material';
import { shouldForwardProps } from '../../utils';
import { Body2 } from '../../styles';

const SchoolDetailsCard = styled(Card, shouldForwardProps)`
    width: 100%;
    padding: ${({ theme }) => theme.spacing(4)};
    gap: ${({ theme }) => theme.spacing(4)};
`;

const MembersCard = styled(Card, shouldForwardProps)<{ isFullScreen?: boolean }>`
    width: ${({ isFullScreen }) => (isFullScreen ? '100%' : 'max-content')};
    min-width: 360px;
    flex: 1;
    padding: ${({ theme }) => theme.spacing(4)};
    gap: ${({ theme }) => theme.spacing(0.5)};
    height: fit-content;
    flex: 1;
`;

const MemberRow = styled(Stack, shouldForwardProps)<{ isFullScreen?: boolean }>`
    display: grid;
    grid-template-columns: ${({ isFullScreen }) =>
        isFullScreen ? '4fr 200px 150px' : 'calc(100% - 120px) 100px'};
    justify-content: space-between;
`;

const EmptyGallery = styled(Stack)`
    background-color: ${({ theme }) => theme.colors.surfaceSecondary};
    border: 1px solid ${({ theme }) => theme.colors.surfaceContainerHighest};
    border-radius: 4px;
    width: 100%;
    height: 400px;
    justify-content: center;
    align-items: center;
    color: ${({ theme }) => theme.colors.onSurfaceSecondary};
`;

const PronounsText = styled(Body2)`
    color: ${({ theme }) => theme.colors.disabledText};
    overflow: hidden;
    position: relative;
    display: inline-block;
    text-overflow: ellipsis;
`;

export { SchoolDetailsCard, MembersCard, EmptyGallery, MemberRow, PronounsText };
