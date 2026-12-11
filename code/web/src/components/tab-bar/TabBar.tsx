'use client';
import { Box, BoxProps } from '@mui/material';
import React, { useId, useState, type JSX } from 'react';
import { Row } from '../../styles';
import { CategoryTab, CategoryTabs, CategoryTabsContainer, TabBarContainer } from './styles';

type TabsProps = BoxProps & {
    tabHeadlines: string[];
    tabContents: JSX.Element[];
    preopenedTab?: number;
    justifyStart?: boolean;
    onSwitchTab?: (index: number) => void;
    wrapTabs?: boolean;
};

export const TabBar = ({
    preopenedTab,
    tabHeadlines,
    tabContents,
    justifyStart = false,
    onSwitchTab,
    wrapTabs,
    ...props
}: TabsProps) => {
    const [activeTab, setActiveTab] = useState(preopenedTab ?? 0);

    /*
     * Ids tie the tab to its panel. `useId` because tab bars nest -- the protopractice detail page
     * renders a subtab bar inside a tab bar, and hardcoded ids would collide.
     */
    const baseId = useId();
    const tabId = (index: number) => `${baseId}-tab-${index}`;
    const panelId = (index: number) => `${baseId}-panel-${index}`;

    // A single content is not a tab set: without a tablist, a tabpanel role would dangle.
    const hasTabs = tabContents.length > 1;

    const onSwitch = (_event: React.SyntheticEvent<Element, Event>, index: number) => {
        setActiveTab(index);
        onSwitchTab?.(index);
    };

    /*
    preopenedTab is mirrored into state during render, not in an effect: the tab is also switched
    locally by onSwitch, so it cannot simply be derived. An effect would paint the old tab first
    and correct it afterwards.
    */
    const [lastPreopenedTab, setLastPreopenedTab] = useState(preopenedTab);
    if (preopenedTab !== lastPreopenedTab) {
        setLastPreopenedTab(preopenedTab);
        if (preopenedTab !== undefined) setActiveTab(preopenedTab);
    }

    return (
        <TabBarContainer {...props}>
            {hasTabs && (
                <Row gap={1}>
                    <CategoryTabsContainer>
                        <CategoryTabs
                            wrapTabs={wrapTabs}
                            value={activeTab}
                            variant='scrollable'
                            scrollButtons
                            onChange={onSwitch}
                            justifyStart={justifyStart}
                        >
                            {tabHeadlines.map((text, index) => (
                                <CategoryTab
                                    key={index}
                                    value={index}
                                    label={text}
                                    id={tabId(index)}
                                    aria-controls={
                                        index === activeTab ? panelId(activeTab) : undefined
                                    }
                                />
                            ))}
                        </CategoryTabs>
                    </CategoryTabsContainer>
                </Row>
            )}
            <Box
                role={hasTabs ? 'tabpanel' : undefined}
                id={hasTabs ? panelId(activeTab) : undefined}
                aria-labelledby={hasTabs ? tabId(activeTab) : undefined}
            >
                {tabContents[activeTab]}
            </Box>
        </TabBarContainer>
    );
};
