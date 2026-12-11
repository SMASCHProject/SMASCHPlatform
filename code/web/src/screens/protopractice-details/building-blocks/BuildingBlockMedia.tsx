import Image from 'next/image';
import { StackProps } from '@mui/material';
import { useState } from 'react';
import ReactPlayer from 'react-player';
import { Slider, Video360Player } from '../../../components';
import { useBreakpoint, useSectionLink, useToggle } from '../../../hooks';
import { getBreakpointValue, UploadType } from '../../../types';
import { BBMedia } from '../../../types/BuildingBlock';
import { QRCodeModal } from '../qr-code-modal/QRCodeModal';
import { BuildingBlockWrapper } from './styles';
import { BuildingBlockIntroduction } from './components/BuildingBlockIntroduction';

interface Props extends StackProps {
    block: BBMedia;
    mediaSliderWidth: string;
}

export const BuildingBlockMedia = ({ block, mediaSliderWidth }: Props) => {
    const breakpoint = useBreakpoint();
    const { media, id } = block;
    const blockId = 'media_' + id;
    const sectionLink = useSectionLink(blockId);
    const [showQrCodeModal, toggleQRCodeModal] = useToggle(false);
    const [imageWidths, setImageWidths] = useState<{ [index: number]: number }>({});

    const onImageLoad =
        (index: number): React.ReactEventHandler<HTMLImageElement> =>
        ({ currentTarget }) => {
            setImageWidths((current) => ({ ...current, [index]: currentTarget.width }));
        };

    const videoWidth = 400 * (16 / 9);

    const galleryImages = media.map((media, index) => {
        const isVideo = media.type === UploadType.Video;
        const is360Video = isVideo && media.is360;
        const minHeight = getBreakpointValue(breakpoint, 300, 400, 600);

        if (is360Video) {
            return (
                <Video360Player key={media.uniqueMediaId} videoUrl={media.url} width={videoWidth} />
            );
        }

        return isVideo ? (
            <ReactPlayer key={media.uniqueMediaId} controls url={media.url} width={videoWidth} />
        ) : (
            <Image
                priority
                alt={media.description ?? ''}
                key={media.uniqueMediaId}
                src={media.url}
                height={minHeight}
                width={1000}
                style={{ width: 'fit-content' }}
                onLoad={onImageLoad(index)}
            />
        );
    });

    return (
        <>
            <BuildingBlockWrapper id={blockId}>
                <BuildingBlockIntroduction
                    {...block}
                    openQRCodeModal={() => toggleQRCodeModal(true)}
                />
                {galleryImages.length === 0 ? null : galleryImages.length === 1 ? (
                    galleryImages[0]
                ) : (
                    <Slider
                        elements={galleryImages}
                        getScrollFactor={(index) => imageWidths[index] ?? videoWidth}
                        sx={{ width: mediaSliderWidth }}
                    />
                )}
            </BuildingBlockWrapper>
            <QRCodeModal
                isOpen={showQrCodeModal}
                close={() => toggleQRCodeModal(false)}
                sectionLink={sectionLink}
            />
        </>
    );
};
