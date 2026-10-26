import styled from '@emotion/styled';
import { Body1, Center } from '../../styles';

const ErrorContainer = styled(Center)`
    min-height: 100vh;
    text-align: center;
`;

const ErrorText = styled(Body1)`
    max-width: 400px;
    margin-bottom: ${({ theme }) => theme.spacing(5)};
`;

export { ErrorContainer, ErrorText };
