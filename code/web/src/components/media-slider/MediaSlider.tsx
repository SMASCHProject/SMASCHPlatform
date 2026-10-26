'use client';

import CloseIcon from '@mui/icons-material/Close';
import Link from '@mui/icons-material/Link';
import { ModalProps } from '@mui/material';
import { useTranslations } from 'next-intl';
import React, { useEffect, useMemo, useState } from 'react';
import { useComponentSize, useDebounceEffect, useImageSizeCalculation } from '../../hooks';
import { Body2, ScreenReaderOnly } from '../../styles';
import { AllUploadTypes, UploadType, UploadedMedia } from '../../types/Upload';
import { isDomain, openInNewTab } from '../../utils';
import { ArrowButton, ArrowDirection } from '../buttons';
import { Video360Player } from '../video-360-player';
import {
    CloseGalleryButton,
    GalleryContent,
    GalleryImage,
    GalleryVideo,
    InfoTextContainer,
    ModalContainer,
    ModalContent,
    Source,
    SourceText,
    SourceTextButton
} from './styles';

interface Props extends Omit<ModalProps, 'children' | 'onClose'> {
    media: UploadedMedia<AllUploadTypes>[];
    initialIndex: number;
    onClose: () => void;
}

const MediaSlider = ({ media, initialIndex, onClose, ...modalProps }: Props) => {
    const t = useTranslations('general');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const [index, setIndex] = useState(initialIndex);
    /*
    The info text height feeds both the image size calculation and the container's own offset.
    Measured through useComponentSize instead of reading a ref during render: a ref read is not
    allowed there (react-hooks/refs) and returned the height of the *previous* render, so the
    offset was wrong on the first paint and stale on every media change.
    */
    const [infoTextSize, setInfoTextRef] = useComponentSize();

    const arrowSize = 48;
    const { imageDimensions, containerRef, onImageLoad, setImageRatio } = useImageSizeCalculation({
        otherElementsHeight: infoTextSize.height,
        otherElementsWidth: 2 * arrowSize
    });

    const selectedMedia = useMemo(() => media[index], [media, index]);
    const { type, name, url, description, source, is360 } = selectedMedia;

    const isImage = type === UploadType.Image;
    const isVideo = type === UploadType.Video || type === UploadType.Weblink;
    const is360Video = isVideo && is360;
    const hasInfo = !!(description || source);

    const isFirstSlide = (i: number) => i === 0;
    const isLastSlide = (i: number) => i === media.length - 1;
    const nextSlide = () => setIndex((i) => (isLastSlide(i) ? i : i + 1));
    const prevSlide = () => setIndex((i) => (isFirstSlide(i) ? i : i - 1));

    useDebounceEffect(
        () => {
            const handleKeyPress = ({ code }: KeyboardEvent) => {
                if (code === 'ArrowRight') nextSlide();
                if (code === 'ArrowLeft') prevSlide();
            };

            addEventListener('keyup', handleKeyPress);
            return () => removeEventListener('keyup', handleKeyPress);
        },
        200,
        []
    );

    useEffect(() => {
        if (selectedMedia.type === UploadType.Weblink) {
            // set individual widget dimensions for some platforms
            if (isDomain(selectedMedia.url, 'mixcloud.com')) {
                setImageRatio(120 / 946);
            } else if (isDomain(selectedMedia.url, 'fb.watch')) {
                setImageRatio(556 / 1036);
                // set player default to fixed aspect ratio of 9/16
            } else setImageRatio(9 / 16);
        }
    }, [selectedMedia, setImageRatio]);

    function preventModalClosing(
        e: React.MouseEvent<HTMLDivElement | HTMLButtonElement, MouseEvent>
    ) {
        e.stopPropagation();
    }

    return (
        <ModalContainer onClose={onClose} {...modalProps}>
            <ModalContent
                ref={containerRef}
                onClick={onClose}
                stretch
                role='dialog'
                aria-modal='true'
                aria-label={t_a11y('media_gallery')}
            >
                {/* eslint-disable jsx-a11y/no-autofocus */}
                <CloseGalleryButton
                    autoFocus
                    aria-label={t_a11y('close_gallery')}
                    icon={<CloseIcon />}
                    onClick={onClose}
                />
                {/* eslint-enable jsx-a11y/no-autofocus */}

                {/*
                    While paging, only the image changes -- focus stays on the arrow button, so
                    there is nothing a screen reader would read out on its own. The region sits in
                    the DOM from mount on so that the later text change gets announced; appearing
                    together with its content, it would stay silent.
                */}
                {media.length > 1 && (
                    <ScreenReaderOnly aria-live='polite' aria-atomic='true'>
                        {t_a11y('media_position', {
                            current: index + 1,
                            total: media.length
                        })}
                    </ScreenReaderOnly>
                )}
                <ArrowButton
                    disabled={isFirstSlide(index)}
                    direction={ArrowDirection.left}
                    aria-label={t_a11y('previous_media')}
                    onClick={(event) => {
                        preventModalClosing(event);
                        prevSlide();
                    }}
                />
                <GalleryContent onClick={preventModalClosing} style={{ ...imageDimensions }}>
                    {type === UploadType.Image ? (
                        <GalleryImage
                            fill
                            priority
                            hasInfo={hasInfo}
                            src={url}
                            // No fallback to the URL: screen readers would otherwise read it
                            // out character by character. If both are missing, the CMS field is
                            // what's needed.
                            alt={description ?? name ?? ''}
                            onLoad={onImageLoad}
                        />
                    ) : is360Video ? (
                        <Video360Player videoUrl={url} {...imageDimensions} />
                    ) : (
                        <GalleryVideo url={url} {...imageDimensions} controls />
                    )}

                    {(hasInfo || !isImage) && (
                        <InfoTextContainer
                            ref={setInfoTextRef}
                            sx={{
                                width: imageDimensions?.width,
                                bottom: `-${infoTextSize.height}px`
                            }}
                        >
                            {description && <Body2>{description}</Body2>}
                            {isImage ? (
                                source && (
                                    <Source>
                                        <Link />
                                        <SourceText>
                                            {t('source_prefix')}
                                            {source}
                                        </SourceText>
                                    </Source>
                                )
                            ) : (
                                <SourceTextButton
                                    icon={<Link />}
                                    label={url}
                                    onClick={() => openInNewTab(url)}
                                />
                            )}
                        </InfoTextContainer>
                    )}
                </GalleryContent>
                <ArrowButton
                    disabled={isLastSlide(index)}
                    direction={ArrowDirection.right}
                    aria-label={t_a11y('next_media')}
                    onClick={(event) => {
                        preventModalClosing(event);
                        nextSlide();
                    }}
                />
            </ModalContent>
        </ModalContainer>
    );
};

export { MediaSlider };
