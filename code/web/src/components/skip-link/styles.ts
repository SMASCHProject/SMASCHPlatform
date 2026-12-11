import styled from '@emotion/styled';
import { Body1Link } from '../../styles';

const SkipLinkAnchor = styled(Body1Link)`
    position: fixed;
    top: ${({ theme }) => theme.spacing(2)};
    left: ${({ theme }) => theme.spacing(2)};
    z-index: ${({ theme }) => theme.zIndex.tooltip};
    padding: ${({ theme }) => `${theme.spacing(1.5)} ${theme.spacing(3)}`};
    border-radius: ${({ theme }) => theme.spacing(0.5)};
    background-color: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.onSurface};
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);

    transform: translateY(calc(-100% - ${({ theme }) => theme.spacing(3)}));
    transition: transform 120ms ease-out;

    &:focus-visible {
        transform: translateY(0);
    }
`;

export { SkipLinkAnchor };
