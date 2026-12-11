import { Card } from '@mui/material';
import styled from '@emotion/styled';
import { shouldForwardProps } from '../../../utils';

const ProfileInfoContainer = styled(Card, shouldForwardProps)`
    height: auto;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    gap: ${({ theme }) => theme.spacing(4)};
    overflow: hidden;
`;

export { ProfileInfoContainer };
