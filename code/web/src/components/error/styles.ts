import styled from '@emotion/styled';
import { Center } from '../../styles';
import { AppLogo } from '../svgs';

const ErrorBox = styled(Center)`
    min-height: 100vh;
    max-width: 480px;
    text-align: center;
`;

const ErrorImage = styled(AppLogo)`
    width: 295px;
    height: 295px;
    margin-bottom: ${({ theme }) => theme.spacing(5)};
    margin-top: ${({ theme }) => theme.spacing(5)};
`;
export { ErrorImage, ErrorBox };
