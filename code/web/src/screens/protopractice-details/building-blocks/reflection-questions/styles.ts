import styled from '@emotion/styled';
import { Card, Stack } from '@mui/material';
import { shouldForwardProps } from '../../../../utils';

const QuestionCardContainer = styled(Stack, shouldForwardProps)`
    background-color: ${({ theme }) => theme.colors.surface};
    width: 100%;
    padding-left: ${({ theme }) => theme.spacing(2)};
    padding-right: ${({ theme }) => theme.spacing(2)};
    padding-top: ${({ theme }) => theme.spacing(1)};
    padding-bottom: ${({ theme }) => theme.spacing(1)};
    border-radius: 4px;
`;

const QuestionContainer = styled(Stack)`
    display: grid;
    grid-template-columns: 40px auto;
    gap: ${({ theme }) => theme.spacing(1.5)};
    align-items: center;
`;

const LightBulbContainer = styled(Stack)`
    align-items: center;
    justify-content: center;
    height: 40px;
    width: 40px;
    border-radius: 50%;
    background-color: ${({ theme }) => theme.colors.secondary};

    > svg {
        color: ${({ theme }) => theme.colors.surface};
        width: 24px;
        height: 24px;
    }
`;

export { QuestionCardContainer, QuestionContainer, LightBulbContainer };
