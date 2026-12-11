import styled from '@emotion/styled';
import { H5 } from '../../styles';
import { Box, Modal } from '@mui/material';
import { shouldForwardProps } from '../../utils';

const ModalContainer = styled(Modal, shouldForwardProps)`
    display: flex;
    align-items: center;
    justify-content: center;
    position: fixed;
    z-index: ${({ theme }) => theme.zIndex.modal};
    inset: 0;
`;

const EllipsedHeadline = styled(H5)`
    overflow: hidden;
    position: relative;
    display: inline-block;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

const ModalContent = styled(Box)`
    background-color: ${({ theme }) => theme.colors.surface};
    border-radius: 24px;
    height: auto;
    width: auto;
    max-width: calc(100vw - 48px);
    max-height: 90%;
    overflow-y: auto;
    padding-top: ${({ theme }) => theme.spacing(5)};
    padding-bottom: ${({ theme }) => theme.spacing(5)};
    padding-left: ${({ theme }) => theme.spacing(7)};
    padding-right: ${({ theme }) => theme.spacing(7)};
`;

export { ModalContainer, ModalContent, EllipsedHeadline };
