import { Stack, StackProps } from '@mui/material';
import { useSectionLink, useToggle } from '../../../hooks';
import { Body1, Row } from '../../../styles';
import { BBTimeline } from '../../../types/BuildingBlock';
import { QRCodeModal } from '../qr-code-modal/QRCodeModal';
import { BuildingBlockWrapper, TimelineColumn, TimelineDivider, TimelineDot } from './styles';
import { BuildingBlockIntroduction } from './components/BuildingBlockIntroduction';

interface Props extends StackProps {
    block: BBTimeline;
}

export const BuildingBlockTimeline = ({ block }: Props) => {
    const { timelinePoint, id } = block;
    const blockId = 'timeline_' + id;
    const [showQrCodeModal, toggleQRCodeModal] = useToggle(false);
    const sectionLink = useSectionLink(blockId);

    return (
        <>
            <BuildingBlockWrapper id={blockId}>
                <BuildingBlockIntroduction
                    {...block}
                    openQRCodeModal={() => toggleQRCodeModal(true)}
                />
                <Row gap={2} sx={{ height: 'fit-content', paddingLeft: 6 }}>
                    <TimelineColumn>
                        {timelinePoint.map((point, index) => (
                            <Body1 key={index}>{point.textLeft}</Body1>
                        ))}
                    </TimelineColumn>
                    <Stack alignItems={'center'} gap={1} py={0.5}>
                        {Array.from({ length: timelinePoint.length * 2 - 1 }).map((_, index) =>
                            index % 2 === 0 ? (
                                <TimelineDot key={index} />
                            ) : (
                                <TimelineDivider key={index} />
                            )
                        )}
                    </Stack>
                    <TimelineColumn>
                        {timelinePoint.map((point, index) => (
                            <Body1 key={index} color='text.disabled'>
                                {point.textRight}
                            </Body1>
                        ))}
                    </TimelineColumn>
                </Row>
            </BuildingBlockWrapper>

            <QRCodeModal
                isOpen={showQrCodeModal}
                close={() => toggleQRCodeModal(false)}
                sectionLink={sectionLink}
            />
        </>
    );
};
