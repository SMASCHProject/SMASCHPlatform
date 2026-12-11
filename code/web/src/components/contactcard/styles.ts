import { Card } from '@mui/material';
import { shouldForwardProps } from '../../utils';
import styled from '@emotion/styled';

const ContactCardContainer = styled(Card, shouldForwardProps)`
    height: auto;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    padding: ${({ theme }) => theme.spacing(4)};
    gap: ${({ theme }) => theme.spacing(1)};
    overflow: hidden;
`;

export { ContactCardContainer };
