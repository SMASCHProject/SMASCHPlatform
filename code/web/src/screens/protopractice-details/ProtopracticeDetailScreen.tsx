'use client';
import { Stack } from '@mui/material';
import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, type JSX } from 'react';
import { ROUTES } from '../../../constants';
import { ContentHeader, TabBar } from '../../components';
import { useBreakpoint, useInitialize, useNavigateTo } from '../../hooks';
import { isCompact, User } from '../../types';
import { Protopractice } from '../../types/Protopractice';
import { ProtopracticeTab } from './building-blocks/ProtopracticeTab';
import { getProtopracticePOV, isPupilAccount, userIsPPAdmin } from '../../utils';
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
    const selectedTab = searchParams.get('tab');

    const canEdit = userIsPPAdmin(user, protopractice);

    // Declared above useInitialize on purpose: the callback below reads it, and reading it before
    // its declaration keeps the memoization from holding.
    const createQueryString = useCallback(
        (name: string, value: string) => {
            const params = new URLSearchParams(searchParams.toString());
            params.set(name, value);
            params.delete('subtab');
            return params.toString();
        },
        [searchParams]
    );

    useInitialize(() => {
        if (selectedTab === null || isNaN(Number(selectedTab)))
            navigateTo(pathname + '?' + createQueryString('tab', '0'));
    });

    const pov = getProtopracticePOV(user, protopractice);
    const hideTeacherTabs = isPupilAccount(user);

    const filteredPPTabs = hideTeacherTabs
        ? protopractice.tabs.filter((tab) => !tab.isTeachersOnly)
        : protopractice.tabs;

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
        navigateTo(pathname + '?' + createQueryString('tab', tabIndex.toString()));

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
                preopenedTab={Number(selectedTab)}
                onSwitchTab={onSwitchTab}
                tabHeadlines={tabBar.headlines}
                tabContents={tabBar.contents}
                justifyStart
            />
        </Stack>
    );
};

export { ProtopracticeDetailsScreen };
