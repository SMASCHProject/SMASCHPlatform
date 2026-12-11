import styled from '@emotion/styled';
import { Card, Stack } from '@mui/material';
import { shouldForwardProps } from '../../utils';
import { Breakpoint, getBreakpointValue } from '../../types';

const TabContentWrapper = styled(Stack, shouldForwardProps)<{ breakpoint: Breakpoint }>`
    flex-wrap: wrap;
    flex-direction: row;
    gap: ${({ theme }) => theme.spacing(3)};
`;

const TabContentContainer = styled(Card, shouldForwardProps)<{ breakpoint: Breakpoint }>`
    display: flex;
    gap: ${({ theme }) => theme.spacing(3)};
    padding: ${({ theme }) => theme.spacing(2)};
    min-width: ${({ breakpoint }) => getBreakpointValue(breakpoint, '360px', '400px', '700px')};
    height: inherit;
    flex: 2;
`;

const SchoolMembersListsContainer = styled(Stack, shouldForwardProps)`
    gap: ${({ theme }) => theme.spacing(3)};
    min-width: 360px;
    width: max-content;
    align-self: start;
    flex: 1;
`;

const SchoolMemberListContainer = styled(Card, shouldForwardProps)`
    display: flex;
    gap: ${({ theme }) => theme.spacing(3)};
    justify-content: flex-start;
    height: auto;
`;

const SchoolMemberListHead = styled(Stack, shouldForwardProps)<{ schoolIndex: number }>`
    background-color: ${({ theme, schoolIndex }) =>
        schoolIndex === 1 ? theme.colors.primaryLight : theme.colors.secondaryLight};
    padding: ${({ theme }) => theme.spacing(4)};
    padding-bottom: ${({ theme }) => theme.spacing(2)};
    width: 100%;
`;

export {
    TabContentWrapper,
    TabContentContainer,
    SchoolMembersListsContainer,
    SchoolMemberListContainer,
    SchoolMemberListHead
};
