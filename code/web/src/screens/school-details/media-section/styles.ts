import styled from '@emotion/styled';
import Image from 'next/image';
import { LabelLarge, Row } from '../../../styles';

const FullSizeImage = styled(Image)`
    object-fit: cover;
    border-radius: 4px;
`;

const SourceContainer = styled(Row)`
    position: absolute;
    bottom: 0;
    right: 0;
    background-color: ${({ theme }) => theme.colors.black};
    color: ${({ theme }) => theme.colors.white};
    padding: ${({ theme }) => theme.spacing(1)};
    border-top-left-radius: 16px;
    opacity: 0.5;
    gap: ${({ theme }) => theme.spacing(1)};
`;

const SourceText = styled(LabelLarge)`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

export { FullSizeImage, SourceContainer, SourceText };
