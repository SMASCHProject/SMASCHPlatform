import { Stack } from '@mui/material';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, type JSX } from 'react';
import { TabBar } from '../../../components';
import { useBreakpoint } from '../../../hooks';
import { getLogger } from '../../../logger/logger';
import { H6 } from '../../../styles';
import { User } from '../../../types';
import { BuildingBlock, BuildingBlockType } from '../../../types/BuildingBlock';
import { Protopractice, ProtopracticePOV } from '../../../types/Protopractice';
import { ProtopracticeTemplate } from '../../../types/ProtopracticeTemplate';
import { School } from '../../../types/School';
import { Tab } from '../../../types/Tab';
import { resolveTabIndex } from '../../../utils';
import { MemberList } from '../member-list/MemberList';
import { TabContentContainer, TabContentWrapper } from '../styles';
import { BuildingBlock360Video } from './BuildingBlock360Video';
import { BuildingBlockAccordion } from './BuildingBlockAccordion';
import { BuildingBlockMedia } from './BuildingBlockMedia';
import { BuildingBlockText } from './BuildingBlockText';
import { BuildingBlockTimeline } from './BuildingBlockTimeline';
import { BuildingBlockDocumentDownload } from './document-download/BuildingBlockDocumentDownload';
import { BuildingBlockMeetingBoard } from './meeting-board/BuildingBlockMeetingBoard';
import { BuildingBlockPostBoard } from './post-board/BuildingBlockPostBoard';
import { BuildingBlockPostItBoard } from './post-it-board/BuildingBlockPostItBoard';
import { BuildingBlockReflectionQuestions } from './reflection-questions/BuildingBlockReflectionQuestions';

const logger = getLogger('protopracticeTab');

type Props = {
    user?: User;
    protopractice: Protopractice | ProtopracticeTemplate;
    tab: Tab;
    schools?: School[];
    pov: ProtopracticePOV;
    hideTeacherTabs?: boolean;
    withMemberList?: boolean;
};

export const ProtopracticeTab = ({
    user,
    protopractice,
    tab,
    schools,
    pov,
    hideTeacherTabs,
    withMemberList
}: Props) => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const breakpoint = useBreakpoint();
    const { content, subtabs, subtabsTitle } = tab;
    // The template preview has no user. Its boards still show, read-only (see the board components).
    const isPreview = pov === ProtopracticePOV.Preview;
    const hasSubtabs = subtabs.length > 0;

    const createQueryString = useCallback(
        (name: string, value: string) => {
            const params = new URLSearchParams(searchParams.toString());
            params.set(name, value);

            return params.toString();
        },
        [searchParams]
    );

    const filteredSubtabs = hideTeacherTabs
        ? subtabs.filter((tab) => !tab.isTeachersOnly)
        : subtabs;
    const selectedSubtab = resolveTabIndex(searchParams.get('subtab'), filteredSubtabs);
    const subTabBar = useMemo(
        () =>
            filteredSubtabs.reduce(
                (tabBar, tab) => ({
                    headlines: [...tabBar.headlines, tab.tabLabel],
                    contents: [
                        ...tabBar.contents,
                        <ProtopracticeTab
                            protopractice={protopractice}
                            key={tab.documentId}
                            pov={pov}
                            hideTeacherTabs={hideTeacherTabs}
                            tab={tab}
                            schools={schools}
                            user={user}
                        />
                    ]
                }),
                {
                    headlines: [] as string[],
                    contents: [] as JSX.Element[]
                }
            ),
        [subtabs]
    );

    const getBuildingBlock = (block: BuildingBlock) => {
        switch (block.type) {
            case BuildingBlockType.Accordion:
                return <BuildingBlockAccordion key={`${block.type}_${block.id}`} block={block} />;
            case BuildingBlockType.DocumentDownload:
                return (
                    <BuildingBlockDocumentDownload
                        key={`${block.type}_${block.id}`}
                        block={block}
                    />
                );
            case BuildingBlockType.Media:
                const memberListWidth = withMemberList ? 370 : 0;
                const mediaSliderWidth = `calc(100vw - 32px - 48px - 80px - ${memberListWidth}px)`;
                return (
                    <BuildingBlockMedia
                        key={`${block.type}_${block.id}`}
                        block={block}
                        mediaSliderWidth={mediaSliderWidth}
                    />
                );

            case BuildingBlockType.MeetingBoard:
                return (
                    <BuildingBlockMeetingBoard
                        key={`${block.type}_${block.id}`}
                        tabId={tab.documentId}
                        block={block}
                        pov={pov}
                    />
                );
            case BuildingBlockType.PostBoard:
                return (
                    (user || isPreview) && (
                        <BuildingBlockPostBoard
                            ppDocumentId={protopractice.documentId}
                            key={`${block.type}_${block.id}`}
                            block={block}
                            pov={pov}
                            tabId={tab.documentId}
                            schools={schools}
                            user={user}
                        />
                    )
                );
            case BuildingBlockType.PostItBoard:
                return (
                    (user || isPreview) && (
                        <BuildingBlockPostItBoard
                            ppDocumentId={protopractice.documentId}
                            key={`${block.type}_${block.id}`}
                            tabId={tab.documentId}
                            block={block}
                            pov={pov}
                            schools={schools}
                            user={user}
                        />
                    )
                );
            case BuildingBlockType.Text:
                return <BuildingBlockText key={`${block.type}_${block.id}`} block={block} />;
            case BuildingBlockType.Timeline:
                return <BuildingBlockTimeline key={`${block.type}_${block.id}`} block={block} />;
            case BuildingBlockType.ReflectionQuestions:
                return (
                    (user || isPreview) && (
                        <BuildingBlockReflectionQuestions
                            key={`${block.type}_${block.id}`}
                            tabId={tab.documentId}
                            block={block}
                            pov={pov}
                            schools={schools}
                            user={user}
                        />
                    )
                );
            case BuildingBlockType.Video360:
                return (
                    <BuildingBlock360Video
                        key={`${block.type}_${block.id}`}
                        block={block}
                        pov={pov}
                        tabId={tab.documentId}
                        ppDocumentId={protopractice.documentId}
                    />
                );
            default:
                logger.error(
                    { blockType: block.type, blockId: block.id },
                    'Missing component for building block type'
                );
                return null;
        }
    };

    const onSwitchSubtab = (tabIndex: number) =>
        router.replace(
            pathname + '?' + createQueryString('subtab', filteredSubtabs[tabIndex].documentId),
            { scroll: false }
        );
    return (
        <TabContentWrapper breakpoint={breakpoint}>
            <TabContentContainer breakpoint={breakpoint}>
                {content ? content.map(getBuildingBlock) : null}
                {hasSubtabs ? (
                    <Stack gap={3} width={'100%'}>
                        {subtabsTitle && <H6 component='h2'>{subtabsTitle}</H6>}
                        <TabBar
                            id='subtabs'
                            preopenedTab={selectedSubtab}
                            onSwitchTab={onSwitchSubtab}
                            tabHeadlines={subTabBar.headlines}
                            tabContents={subTabBar.contents}
                        />
                    </Stack>
                ) : null}
            </TabContentContainer>
            {withMemberList && (
                <MemberList protopractice={protopractice as Protopractice} pov={pov} user={user} />
            )}
        </TabContentWrapper>
    );
};
