import styled from '@emotion/styled';
import { Badge } from '@mui/material';

export const StyledBadge = styled(Badge)`
    & .MuiBadge-badge {
        background-color: ${({ theme }) => theme.colors.onTertiaryVariant};
    }
    color: ${({ theme }) => theme.colors.surface};
`;
