import styled from '@emotion/styled';
import { Modal, Stack } from '@mui/material';
import { shouldForwardProps } from '../../../utils';

const ModalContainer = styled(Modal, shouldForwardProps)`
    display: flex;
    align-items: center;
    justify-content: center;
    position: fixed;
    z-index: ${({ theme }) => theme.zIndex.modal};
    inset: 0;
`;

const ModalContent = styled(Stack)`
    background-color: ${({ theme }) => theme.colors.surface};
    border-radius: 24px;
    height: auto;
    width: auto;
    max-width: calc(100vw - 48px);
    max-height: 90%;
`;

export { ModalContainer, ModalContent };
