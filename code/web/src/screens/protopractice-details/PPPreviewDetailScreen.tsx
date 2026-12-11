'use client';
import { Stack } from '@mui/material';
import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, type JSX } from 'react';
import { ROUTES } from '../../../constants';
import { ContentHeader, TabBar } from '../../components';
import { useBreakpoint, useNavigateTo } from '../../hooks';
import { isCompact } from '../../types';
import { ProtopracticePOV } from '../../types/Protopractice';
import { ProtopracticeTemplate } from '../../types/ProtopracticeTemplate';
import { resolveTabIndex } from '../../utils';
import { ProtopracticeTab } from './building-blocks/ProtopracticeTab';

interface Props {
    template: ProtopracticeTemplate;
}

const PPPreviewDetailsScreen = ({ template }: Props) => {
    const breakpoint = useBreakpoint();
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const navigateTo = useNavigateTo();

    const selectedTab = resolveTabIndex(searchParams.get('tab'), template.tabs);

    const createQueryString = useCallback(
        (name: string, value: string) => {
            const params = new URLSearchParams(searchParams.toString());
            params.set(name, value);
            params.delete('subtab');

            return params.toString();
        },
        [searchParams]
    );

    const tabBar = useMemo(
        () =>
            template.tabs.reduce(
                (tabBar, tab) => ({
                    headlines: [...tabBar.headlines, tab.tabLabel],
                    contents: [
                        ...tabBar.contents,
                        <ProtopracticeTab
                            protopractice={template}
                            key={tab.identifier}
                            pov={ProtopracticePOV.Preview}
                            tab={tab}
                            hideTeacherTabs={false}
                        />
                    ]
                }),
                {
                    headlines: [] as string[],
                    contents: [] as JSX.Element[]
                }
            ),
        [template]
    );

    const onSwitchTab = (tabIndex: number) => {
        const pathWithTabQuery =
            pathname + '?' + createQueryString('tab', template.tabs[tabIndex].documentId);

        navigateTo(pathWithTabQuery);
    };

    return (
        <Stack ml={isCompact(breakpoint) ? 2 : 3} mr={isCompact(breakpoint) ? 4 : 3} gap={2} mb={5}>
            <ContentHeader
                title={template.name}
                hasBackButton={true}
                onGoBack={() => navigateTo(ROUTES.Previews)}
            />
            <Stack gap={3}>
                <TabBar
                    preopenedTab={selectedTab}
                    onSwitchTab={onSwitchTab}
                    tabHeadlines={tabBar.headlines}
                    tabContents={tabBar.contents}
                    justifyStart
                />
            </Stack>
        </Stack>
    );
};

export { PPPreviewDetailsScreen };
