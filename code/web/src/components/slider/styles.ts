import styled from '@emotion/styled';
import { shouldForwardProps } from '../../utils';
import { Box } from '@mui/material';
import { Row } from '../../styles';

const SliderContainer = styled(Box)`
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* Internet Explorer 10+ */

    .container::-webkit-scrollbar {
        /* WebKit */
        width: 0;
        height: 0;
    }
`;

const SlidableContent = styled(Row)`
    gap: ${({ theme }) => theme.spacing(3)};
    margin-bottom: ${({ theme }) => theme.spacing(4)};
    min-width: fit-content;
    width: 100%;
    justify-content: center;
`;

const SliderDotsContainer = styled(Box, shouldForwardProps)`
    display: flex;
    align-self: center;
    width: fit-content;
    .MuiMobileStepper-dots {
        gap: ${({ theme }) => theme.spacing(1)};
        height: 100%;
        align-items: center;
    }
    .MuiMobileStepper-dotActive {
        background-color: ${({ theme }) => theme.colors.onSurfaceSecondary};
    }
`;

export { SliderContainer, SlidableContent, SliderDotsContainer };
