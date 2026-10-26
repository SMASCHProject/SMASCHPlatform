import styled from '@emotion/styled';
import { Body1, Body2 } from '../../styles';
import { shouldForwardProps } from '../../utils';

const UserInfoTitle = styled(Body1, shouldForwardProps)`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

const UserPronouns = styled(Body1, shouldForwardProps)`
    color: ${({ theme }) => theme.colors.outline};
`;

const UserInfoSubtitle = styled(Body2, shouldForwardProps)`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

export { UserInfoTitle, UserPronouns, UserInfoSubtitle };
