import styled from '@emotion/styled';
import { Box, Modal } from '@mui/material';
import { shouldForwardProps } from '../../../utils';

const ModalStepperContainer = styled(Modal, shouldForwardProps)`
    display: flex;
    align-items: center;
    justify-content: center;
    position: fixed;
    z-index: ${({ theme }) => theme.zIndex.modal};
    inset: 0;
`;

const ModalStepperContent = styled(Box)`
    background-color: ${({ theme }) => theme.colors.surface};
    border-radius: 24px;
    height: auto;
    padding-top: ${({ theme }) => theme.spacing(5)};
    padding-bottom: ${({ theme }) => theme.spacing(5)};
    padding-left: ${({ theme }) => theme.spacing(7)};
    padding-right: ${({ theme }) => theme.spacing(7)};
    overflow-y: scroll;
    overflow-x: hidden;
    max-height: 100%;
    max-width: calc(100% - 112px);
    width: 800px;
`;

export { ModalStepperContainer, ModalStepperContent };
