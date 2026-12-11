import styled from '@emotion/styled';
import { alpha } from '@mui/material/styles';
import { IconButton } from '@mui/material';

const StyledIconButton = styled(IconButton)`
    color: ${({ theme }) => theme.colors.onSurfaceSecondary};
    &:hover {
        background-color: ${({ theme }) =>
            alpha(theme.colors.onSurfaceSecondary, theme.palette.action?.hoverOpacity ?? 0)};
    }
`;

export { StyledIconButton };
