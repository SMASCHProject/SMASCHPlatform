import styled from '@emotion/styled';
import { Body1, Body2, Body3 } from '../../../styles';
import { shouldForwardProps } from '../../../utils';

const AuthorName = styled(Body1, shouldForwardProps)`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

const AuthorNameSmall = styled(Body2, shouldForwardProps)`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

const CreationDate = styled(Body2, shouldForwardProps)`
    overflow: hidden;
    text-overflow: ellipsis;
    color: ${({ theme }) => theme.colors.onSurfaceSecondary};
`;

const CreationDateSmall = styled(Body3, shouldForwardProps)`
    overflow: hidden;
    text-overflow: ellipsis;
    color: ${({ theme }) => theme.colors.onSurfaceSecondary};
`;

export { AuthorName, AuthorNameSmall, CreationDate, CreationDateSmall };
