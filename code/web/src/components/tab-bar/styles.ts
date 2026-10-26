import styled from '@emotion/styled';
import { Box, Tab, Tabs } from '@mui/material';
import { GridRow } from '../../styles';
import { shouldForwardProps } from '../../utils';

const TabBarContainer = styled(Box, shouldForwardProps)`
    display: grid;
    // makes TabBar take up 100% of the parent container and does not exceed that
    grid-template-columns: repeat(auto-fit, minmax(0, 100%));
    border-radius: 12px;
    gap: ${({ theme }) => theme.spacing(3)};
`;

const CategoryTabsContainer = styled(GridRow)`
    justify-content: space-around;
    width: 100%;
`;

type CategoryTabsProps = {
    justifyStart: boolean;
    wrapTabs?: boolean;
};
const CategoryTabs = styled(Tabs, shouldForwardProps)<CategoryTabsProps>`
    flex: 1;
    width: 100%;
    border-bottom: ${({ theme }) => theme.colors.disabledText} 1px solid;
    .MuiTabs-flexContainer {
        justify-content: ${({ justifyStart }) => (justifyStart ? `flex-start` : `space-around`)};
    }
    .MuiTabs-scrollButtons.Mui-disabled {
        opacity: 0.3;
    }
    .MuiTabs-indicator {
        border-top-right-radius: 8px;
        border-top-left-radius: 8px;
    }

    ${({ wrapTabs }) =>
        wrapTabs &&
        `.MuiTabs-indicator {
        display: none;
    }
    .MuiTabs-flexContainer {
        flex-wrap: wrap;
    }`}
`;

const CategoryTab = styled(Tab)`
    font-family: ${({ theme }) => theme.fonts.montserrat};
    font-weight: 500;
    font-size: 14px;
    line-height: 20px;
    text-transform: none;
    color: ${({ theme }) => theme.colors.onSurface};
    height: 32px;
`;

export { CategoryTabsContainer, CategoryTabs, CategoryTab, TabBarContainer };
