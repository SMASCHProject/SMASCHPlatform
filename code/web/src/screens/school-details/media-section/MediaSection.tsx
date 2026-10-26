'use client';
import ReactPlayer from 'react-player';
import { useTranslations } from 'next-intl';
import { Body1, Center, H6 } from '../../../styles';
import { Box, Stack } from '@mui/material';
import { useBreakpoint, useImageSizeCalculation, useTheme } from '../../../hooks';
import { isCompact, UploadedMedia, UploadType, getBreakpointValue } from '../../../types';
import { FullSizeImage, SourceContainer, SourceText } from './styles';
import { Link } from '@mui/icons-material';
import { ChipContainerProps, LoadingTagContainer } from '../../../components';
import dynamic from 'next/dynamic';

/* To avoid server from trying to access DOM element in component */
const TagContainer = dynamic<ChipContainerProps>(
    () => import('../../../components').then((module) => module.TagContainer),
    {
        ssr: false,
        loading: () => <LoadingTagContainer />
    }
);
type Props = {
    title?: string;
    text?: string;
    placeholder?: string;
    tags?: string[];
    media?: UploadedMedia<UploadType.Image | UploadType.Video>;
    showPlaceholder?: boolean;
};

export const MediaSection = ({ title, text, placeholder, tags, media, showPlaceholder }: Props) => {
    const t = useTranslations('general');
    const breakpoint = useBreakpoint();
    const { colors } = useTheme();
    const hasTags = tags && tags.length > 0;
    const { imageDimensions, containerRef, onImageLoad, containerSize } = useImageSizeCalculation(
        {}
    );

    if (!text && !hasTags && !media && !showPlaceholder) return null;

    const renderFullSizeMedia = () => {
        if (!media) return null;
        const { url, name, description, source } = media;
        const isVideo = ReactPlayer.canPlay(url);
        const videoWidth = containerSize.height * (16 / 9);

        const maxDimensions = { maxHeight: containerSize.height, maxWidth: containerSize.width };

        return (
            <Center ref={containerRef}>
                {isVideo ? (
                    <ReactPlayer
                        controls
                        url={url}
                        width={videoWidth}
                        style={{
                            minHeight: getBreakpointValue(breakpoint, 200, 300, 400),
                            ...maxDimensions
                        }}
                    />
                ) : (
                    <Box
                        sx={{
                            position: 'relative',
                            ...imageDimensions,
                            ...maxDimensions,
                            minHeight: getBreakpointValue(breakpoint, 200, 300, 400)
                        }}
                    >
                        <FullSizeImage
                            fill
                            priority
                            src={url}
                            alt={description ?? name ?? ''}
                            onLoad={onImageLoad}
                        />

                        {source && (
                            <SourceContainer>
                                <Link />
                                <SourceText>{`${isCompact(breakpoint) ? '' : t('source_prefix')} ${source}`}</SourceText>
                            </SourceContainer>
                        )}
                    </Box>
                )}
            </Center>
        );
    };

    const renderPlaceholder = () =>
        showPlaceholder && placeholder ? (
            <Body1 color={colors.disabledText}>{placeholder}</Body1>
        ) : null;

    return (
        <Stack gap={2}>
            {title && <H6 component='h3'>{title}</H6>}
            {text ? (
                <Body1>{text}</Body1>
            ) : hasTags ? (
                <TagContainer
                    tags={tags.map((word) => ({ title: word }))}
                    sx={{
                        width: getBreakpointValue(breakpoint, '100%', '70%', '60%'),
                        height: 'fit-content',
                        alignItems: 'center',
                        alignSelf: 'center'
                    }}
                />
            ) : (
                renderPlaceholder()
            )}
            {renderFullSizeMedia()}
        </Stack>
    );
};
