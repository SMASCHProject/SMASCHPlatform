import { Add } from '@mui/icons-material';
import { StackProps } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { addMeeting } from '../../../../api/building-blocks/meetings/addMeeting';
import { deleteMeeting } from '../../../../api/building-blocks/meetings/deleteMeeting';
import { updateMeeting } from '../../../../api/building-blocks/meetings/updateMeeting';
import { FilledButton, NoEntries } from '../../../../components';
import { useLocale, useSectionLink, useToggle } from '../../../../hooks';
import { getLogger } from '../../../../logger/logger';
import { Body1Bold, Body2 } from '../../../../styles';
import {
    BBMeetingBoard,
    MeetingContainer,
    RCreateMeetingData
} from '../../../../types/BuildingBlock';
import { ProtopracticePOV } from '../../../../types/Protopractice';
import { QRCodeModal } from '../../qr-code-modal/QRCodeModal';
import { BuildingBlockIntroduction } from '../components/BuildingBlockIntroduction';
import { BuildingBlockContainer } from '../components/container/BuildingBlockContainer';
import { BuildingBlockContainerContent } from '../components/container/BuildingBlockContainerContent';
import { BuildingBlockWrapper } from '../styles';
import { EditCreateMeetingModal } from './AnnounceMeetingModal';
import { MeetingCard } from './MeetingCard';
import { AnnounceMeetingContainer } from './styles';

const logger = getLogger('meetingBoard');

interface Props extends StackProps {
    tabId: string;
    block: BBMeetingBoard;
    pov: ProtopracticePOV;
}

export const BuildingBlockMeetingBoard = ({ tabId, block, pov }: Props) => {
    const { locale } = useLocale();
    const t = useTranslations('buildingblocks');
    const [showQrCodeModal, toggleQRCodeModal] = useToggle(false);
    const [showMeetingModal, toggleMeetingModal] = useToggle(false);

    const [containers, setContainers] = useState<MeetingContainer[]>(block.meetingContainer);
    const { meetingContainer, id } = block;
    const blockId = 'meeting_ ' + id;
    const sectionLink = useSectionLink(blockId);

    const isTogether = block.isTogether && meetingContainer.length === 1;

    const canAddMeetings = pov === ProtopracticePOV.Admin || pov === ProtopracticePOV.Member;
    const isPreview = pov === ProtopracticePOV.Preview;

    const renderContainerContent = (containerIndex: number) => {
        const container = containers[containerIndex];
        const { containerTitle, containerDescription } = container;

        const { meetings } = container;

        const onSubmitMeeting = async (meeting: RCreateMeetingData) => {
            const createBody = {
                locale,
                tabId,
                bbId: block.id,
                containerId: container.id,
                meeting
            };

            return addMeeting(createBody).then((res) => {
                if (res.meetingContainer !== null) {
                    setContainers((prevContainers) => {
                        return prevContainers.map((c, index) =>
                            index === containerIndex && res.meetingContainer
                                ? res.meetingContainer
                                : c
                        );
                    });
                } else {
                    logger.error({ err: res.error, blockId: block.id }, 'Could not create meeting');
                }
                toggleMeetingModal(false);
            });
        };

        const onEditMeeting = async (meetingId: number, data: RCreateMeetingData) => {
            const updateBody = {
                locale,
                tabId,
                bbId: block.id,
                containerId: container.id,
                meeting: { ...data, id: meetingId }
            };

            return updateMeeting(updateBody).then((res) => {
                if (res.meetingContainer !== null) {
                    setContainers((prevContainers) => {
                        return prevContainers.map((c, index) =>
                            index === containerIndex && res.meetingContainer
                                ? res.meetingContainer
                                : c
                        );
                    });
                } else {
                    logger.error(
                        { err: res.error, blockId: block.id, meetingId },
                        'Could not update meeting'
                    );
                }
                toggleMeetingModal(false);
            });
        };

        const onDeleteMeeting = (meetingId: number) => {
            const deleteBody = {
                locale,
                tabId,
                bbId: block.id,
                containerId: container.id,
                meetingId
            };

            deleteMeeting(deleteBody).then(({ success }) => {
                if (success)
                    setContainers((prevContainers) => {
                        return prevContainers.map((c, index) =>
                            index === containerIndex
                                ? { ...c, meetings: c.meetings.filter((m) => m.id !== meetingId) }
                                : c
                        );
                    });
            });
        };

        const meeting = meetings.length === 0 ? undefined : meetings[0];
        const content = meeting ? (
            <>
                <MeetingCard
                    key={meeting.id}
                    meeting={meeting}
                    canEdit={canAddMeetings}
                    onDelete={() => onDeleteMeeting(meeting.id)}
                    onEdit={() => toggleMeetingModal(true)}
                />
                <EditCreateMeetingModal
                    onSubmit={(meetingData) => onEditMeeting(meeting.id, meetingData)}
                    isPreview={isPreview}
                    meeting={meeting}
                    isOpen={showMeetingModal}
                    toggleModal={toggleMeetingModal}
                />
            </>
        ) : canAddMeetings || isPreview ? (
            <AnnounceMeetingContainer>
                <Body1Bold>{t('meeting_add_title')}</Body1Bold>
                <Body2>{t('meeting_info')}</Body2>
                <FilledButton
                    label={t('meeting_add_button')}
                    icon={<Add />}
                    onClick={() => toggleMeetingModal(true)}
                    disabled={isPreview}
                />

                <EditCreateMeetingModal
                    onSubmit={onSubmitMeeting}
                    isPreview={isPreview}
                    isOpen={showMeetingModal}
                    toggleModal={toggleMeetingModal}
                />
            </AnnounceMeetingContainer>
        ) : (
            <NoEntries sx={{ alignSelf: 'center' }} />
        );

        return (
            <BuildingBlockContainerContent
                pov={pov}
                title={containerTitle}
                description={containerDescription}
                sections={[
                    {
                        id: 123,
                        content
                    }
                ]}
            />
        );
    };

    const leftContainer = renderContainerContent(0);
    const rightContainer =
        isTogether || meetingContainer.length < 2 ? null : renderContainerContent(1);

    if (!leftContainer) return null;

    return (
        <>
            <BuildingBlockWrapper id={blockId}>
                <BuildingBlockIntroduction
                    {...block}
                    openQRCodeModal={() => toggleQRCodeModal(true)}
                />
                <BuildingBlockContainer
                    isTogether={isTogether}
                    firstContainer={leftContainer}
                    secondContainer={rightContainer}
                />
            </BuildingBlockWrapper>
            <QRCodeModal
                isOpen={showQrCodeModal}
                close={() => toggleQRCodeModal(false)}
                sectionLink={sectionLink}
            />
        </>
    );
};
