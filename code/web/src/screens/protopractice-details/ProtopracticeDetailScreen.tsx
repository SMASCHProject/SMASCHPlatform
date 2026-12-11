'use client';
import { Stack } from '@mui/material';
import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, type JSX } from 'react';
import { ROUTES } from '../../../constants';
import { ContentHeader, TabBar } from '../../components';
import { useBreakpoint, useNavigateTo } from '../../hooks';
import { isCompact, User } from '../../types';
import { Protopractice } from '../../types/Protopractice';
import { ProtopracticeTab } from './building-blocks/ProtopracticeTab';
import { getProtopracticePOV, isPupilAccount, resolveTabIndex, userIsPPAdmin } from '../../utils';
import { ProtopracticeEditMenu } from './edit-pp/ProtopracticeEditMenu';

interface Props {
    protopractice: Protopractice;
    user: User;
}

const ProtopracticeDetailsScreen = ({ protopractice, user }: Props) => {
    const breakpoint = useBreakpoint();
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const navigateTo = useNavigateTo();
    const isPupilAcc = isPupilAccount(user);

    const canEdit = userIsPPAdmin(user, protopractice);

    const createQueryString = useCallback(
        (name: string, value: string) => {
            const params = new URLSearchParams(searchParams.toString());
            params.set(name, value);
            params.delete('subtab');
            return params.toString();
        },
        [searchParams]
    );

    const pov = getProtopracticePOV(user, protopractice);
    const hideTeacherTabs = isPupilAccount(user);

    const filteredPPTabs = hideTeacherTabs
        ? protopractice.tabs.filter((tab) => !tab.isTeachersOnly)
        : protopractice.tabs;
    const selectedTab = resolveTabIndex(searchParams.get('tab'), filteredPPTabs);

    const tabBar = useMemo(
        () =>
            filteredPPTabs.reduce(
                (tabBar, tab, index) => ({
                    headlines: [...tabBar.headlines, tab.tabLabel],
                    contents: [
                        ...tabBar.contents,
                        <ProtopracticeTab
                            protopractice={protopractice}
                            key={tab.identifier}
                            pov={pov}
                            hideTeacherTabs={hideTeacherTabs}
                            tab={tab}
                            withMemberList={index === 0}
                            schools={protopractice.schools}
                            user={user}
                        />
                    ]
                }),
                {
                    headlines: [] as string[],
                    contents: [] as JSX.Element[]
                }
            ),
        [protopractice.tabs]
    );

    const onSwitchTab = (tabIndex: number) =>
        navigateTo(pathname + '?' + createQueryString('tab', filteredPPTabs[tabIndex].documentId));

    return (
        <Stack ml={isCompact(breakpoint) ? 2 : 3} mr={isCompact(breakpoint) ? 4 : 3} gap={2} mb={5}>
            <ContentHeader
                title={protopractice.title}
                hasBackButton={!isPupilAcc}
                onGoBack={() => navigateTo(ROUTES.Protopractices)}
                additionalElements={
                    canEdit
                        ? [<ProtopracticeEditMenu key='edit-menu' protopractice={protopractice} />]
                        : []
                }
            />

            <TabBar
                preopenedTab={selectedTab}
                onSwitchTab={onSwitchTab}
                tabHeadlines={tabBar.headlines}
                tabContents={tabBar.contents}
                justifyStart
            />
        </Stack>
    );
};

export { ProtopracticeDetailsScreen };
