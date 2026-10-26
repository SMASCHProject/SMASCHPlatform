import styled from '@emotion/styled';
import { Popover } from '@mui/material';

// Positioned rich content, not a menu of actions -- Popover gives the same anchor/position
// behaviour without Menu's implicit role="menu" (which requires menuitem children and made the
// plain text content an aria-required-children violation).
const RichTooltip = styled(Popover)`
    margin: ${({ theme }) => theme.spacing(4)};
    .MuiPaper-root {
        border-radius: 12px;
    }
`;

export { RichTooltip };
