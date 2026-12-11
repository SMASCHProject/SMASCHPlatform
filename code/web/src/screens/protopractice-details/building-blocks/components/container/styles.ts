import styled from '@emotion/styled';
import { Stack } from '@mui/material';
import { shouldForwardProps } from '../../../../../utils';

const ContainerTitleRow = styled(Stack, shouldForwardProps)<{
    hasTitle: boolean;
    hasSettings?: boolean;
}>`
    gap: ${({ theme }) => theme.spacing(1)};
    flex-direction: row;
    justify-content: ${({ hasTitle, hasSettings }) =>
        hasTitle && hasSettings ? 'space-between' : hasSettings ? 'flex-end' : 'flex-start'};
    height: ${({ hasTitle, hasSettings }) => (!hasTitle && !hasSettings ? '40px' : 'auto')};
`;
export { ContainerTitleRow };
