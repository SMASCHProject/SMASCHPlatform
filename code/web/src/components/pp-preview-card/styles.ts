import { Card } from '@mui/material';
import styled from '@emotion/styled';
import { shouldForwardProps, type WithComponent } from '../../utils';

const TemplateCardContainer = styled(Card, shouldForwardProps)<WithComponent>`
    width: 260px;
    height: 320px;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    overflow: hidden;
    border-radius: ${({ theme }) => theme.spacing(0.5)};
    cursor: pointer;
    position: relative;
    border: 1px solid ${({ theme }) => theme.colors.disabled};
`;

export { TemplateCardContainer };
