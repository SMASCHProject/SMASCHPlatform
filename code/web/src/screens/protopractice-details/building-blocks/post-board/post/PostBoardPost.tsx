'use client';

import { Check, Delete, DescriptionOutlined, Link, VisibilityOff } from '@mui/icons-material';
import { CircularProgress, Stack } from '@mui/material';
import { ArrowLeftIcon, ArrowRightIcon } from '@mui/x-date-pickers';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import ReactPlayer from 'react-player';
import {
    IconButton,
    MediaSlider,
    ProfilePicture,
    SMASCHSnackbar,
    TextButton,
    Video360Player
} from '../../../../../components';
import {
    useBreakpoint,
    useImageSizeCalculation,
    useIsOverflowing,
    useTheme,
    useToggle
} from '../../../../../hooks';
import { useTranslateText } from '../../../../../hooks/useTranslate';
import { getLogger } from '../../../../../logger/logger';
import { Body3, Column, Row } from '../../../../../styles';
import { isCompact } from '../../../../../types';
import { Post, PostMedia } from '../../../../../types/BuildingBlock';
import { UploadType } from '../../../../../types/Upload';
import { formatDate, getUploadName, openInNewTab } from '../../../../../utils';
import {
    GalleryMedia,
    isAudioUrl,
    isWebLink,
    uploadIsImageOrVideo,
    urlIsImage
} from '../../../../../utils/files';
import { PostCommentSection } from './comment-section/PostCommentSection';
import {
    ArrowContainer,
    AuthorName,
    FullSizeImage,
    FullSizeImageContainer,
    FullSizeImageFrame,
    Gallery,
    GalleryImage,
    GalleryItem,
    GalleryVideo,
    ImagesList,
    PlayVideoButton,
    PostContainer,
    PostText,
    PostTitle,
    TimeDistance
} from './styles';

const logger = getLogger('postLogger');

interface Props {
    post: Post;
    tabId: string;
    bbId: number;
    containerId: number;
    sectionId: number;
    /** Absent when the user may not remove this post (`canRemoveEntry`). */
    handleDeletePost?: (postId: number, sectionId: number) => void;
    isHidden: boolean;
    onApprovePost?: (postId: number, sectionId: number) => void;
    shouldTranslatePost?: boolean;
    translationLanguage: string;
}

enum ScrollDirection {
    Left,
    Right
}

const PostBoardPost = ({
    post,
    tabId,
    bbId,
    containerId,
    sectionId,
    handleDeletePost,
    isHidden,
    onApprovePost,
    shouldTranslatePost = false,
    translationLanguage
}: Props) => {
    const { title, text, author, media, links } = post;
    const t_bb = useTranslations('buildingblocks');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const t_general = useTranslations('general');
    const { colors } = useTheme();

    const breakpoint = useBreakpoint();
    const imagesListRef = useRef<HTMLElement | null>(null);

    const [mediaInFullSize, setMediaInFullSize] = useState<PostMedia | undefined>(undefined);
    const [videoLoading, setVideoLoading] = useState(false);

    const [indexInSlider, setIndexInSlider] = useState<number>();

    const [showLeftArrow, setShowLeftArrow] = useToggle();
    const [showRightArrow, setShowRightArrow] = useToggle();

    const { imageDimensions, containerRef, onImageLoad, containerSize } = useImageSizeCalculation(
        {}
    );
    useIsOverflowing(imagesListRef, (val) => setShowRightArrow(val));

    const {
        translatedText: translatedTitle,
        setShouldTranslate: setShouldTranslateTitle,
        translationError: translationErrorTitle,
        setTranslationError: setTranslationErrorTitle
    } = useTranslateText(title, translationLanguage);

    const {
        translatedText: translatedText,
        setShouldTranslate: setShouldTranslateText,
        translationError: translationErrorText,
        setTranslationError: setTranslationErrorText
    } = useTranslateText(text, translationLanguage);

    const hasTranslationError = translationErrorTitle || translationErrorText;
    const clearTranslationErrors = () => {
        setTranslationErrorTitle(false);
        setTranslationErrorText(false);
    };

    useEffect(() => {
        const shouldTranslateTitle = !!(shouldTranslatePost && title);
        const shouldTranslateText = !!(shouldTranslatePost && text);

        setShouldTranslateTitle(shouldTranslateTitle);
        setShouldTranslateText(shouldTranslateText);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shouldTranslatePost, text, title]);

    const { imagesAndVideos, filesAndLinks } = useMemo(() => {
        const imagesAndVideos: PostMedia[] = [];
        const filesAndLinks: string[] = [];

        media.forEach((mediaItem) => {
            if (uploadIsImageOrVideo(mediaItem.url) || isAudioUrl(mediaItem.url))
                imagesAndVideos.push(mediaItem);
            else filesAndLinks.push(mediaItem.url);
        });
        links.map((link) => {
            if (isWebLink(link)) filesAndLinks.push(link);
        });
        return { imagesAndVideos, filesAndLinks };
    }, [media, links]);

    if (isHidden || (!onApprovePost && !post.isApproved)) {
        return (
            <PostContainer breakpoint={breakpoint}>
                {author && (
                    <Row gap={2} stretch>
                        <Row gap={2}>
                            <ProfilePicture
                                backgroundColor={colors.surfaceContainerHigh}
                                imageUrl={author.profilePicture?.url}
                            />
                            <Column>
                                <AuthorName color={colors.disabledText}>
                                    {author.username}
                                </AuthorName>
                                <TimeDistance color={colors.disabledText}>
                                    {post.date ? formatDate(new Date(post.date)) : ''}
                                </TimeDistance>
                            </Column>
                        </Row>
                        <Stack>
                            <VisibilityOff
                                sx={{ flex: 1, color: colors.disabled, height: 60, width: 60 }}
                            />
                            <Body3 sx={{ color: colors.disabledText }}>{t_bb('hidden')}</Body3>
                        </Stack>
                    </Row>
                )}
            </PostContainer>
        );
    }

    const createUploadedMediaElement = (mediaItems: PostMedia[]): GalleryMedia[] => {
        const uploadedMedia: GalleryMedia[] = [];
        mediaItems.forEach((mediaItem, index) => {
            const { url, is360 } = mediaItem;
            if (isWebLink(url))
                uploadedMedia.push({
                    type: UploadType.Weblink,
                    url,
                    id: index,
                    documentId: '',
                    uniqueMediaId: 'weblink_' + index,
                    is360
                });
            else if (urlIsImage(url))
                uploadedMedia.push({
                    type: UploadType.Image,
                    url,
                    id: index,
                    documentId: '',
                    uniqueMediaId: 'image' + index
                });
            else if (isAudioUrl(url))
                uploadedMedia.push({
                    type: UploadType.Audio,
                    url,
                    id: index,
                    documentId: '',
                    uniqueMediaId: 'audio' + index
                });
            else if (ReactPlayer.canPlay(url))
                uploadedMedia.push({
                    type: UploadType.Video,
                    url,
                    id: index,
                    documentId: '',
                    uniqueMediaId: 'video' + index,
                    is360
                });
        });
        return uploadedMedia;
    };

    const openSlider = () => {
        const indexToOpen = imagesAndVideos?.findIndex((m) => m.url === mediaInFullSize?.url);
        if (indexToOpen !== undefined && indexToOpen >= 0) setIndexInSlider(indexToOpen);
        else logger.error('Could not open slider');
    };

    const renderFullSizeMedia = () => {
        if (imagesAndVideos.length === 0) return null;
        const currentMedia = mediaInFullSize ?? imagesAndVideos[0];
        const url = currentMedia.url;
        const isVideo = ReactPlayer.canPlay(url);
        const is360Video = isVideo && currentMedia.is360;
        const isCompactLayout = isCompact(breakpoint);
        const calculatedHeight = containerSize.width / (16 / 9);
        const videoWidth = containerSize.height * (16 / 9);

        const maxDimensions = { maxHeight: containerSize.height, maxWidth: containerSize.width };

        return (
            <FullSizeImageFrame
                ref={containerRef}
                sx={{ height: calculatedHeight, maxHeight: 'calc(100vh * 0.3)' }}
                onClick={() => !isCompactLayout && !is360Video && openSlider()}
            >
                {is360Video ? (
                    <Video360Player
                        videoUrl={url}
                        width={videoWidth}
                        sx={{ pointerEvents: 'auto', ...maxDimensions }}
                    />
                ) : isVideo ? (
                    <>
                        {videoLoading && (
                            <CircularProgress size={32} sx={{ position: 'absolute', zIndex: 1 }} />
                        )}
                        <GalleryVideo
                            url={url}
                            width={videoWidth}
                            style={{
                                pointerEvents: 'auto',
                                ...maxDimensions
                            }}
                            controls
                            light
                            // The preview wrapper is a nameless, roleless div. The button inside
                            // carries both; its click bubbles to the wrapper and starts playback.
                            previewTabIndex={null}
                            playIcon={
                                <PlayVideoButton type='button' aria-label={t_a11y('play_video')} />
                            }
                            onClickPreview={() => setVideoLoading(true)}
                            onReady={() => setVideoLoading(false)}
                        />
                    </>
                ) : (
                    <FullSizeImageContainer
                        sx={{
                            ...imageDimensions,
                            ...maxDimensions,
                            minHeight: 170
                        }}
                    >
                        <FullSizeImage
                            fill
                            priority
                            src={url}
                            alt={t_a11y('post_image')}
                            onLoad={onImageLoad}
                        />
                    </FullSizeImageContainer>
                )}
            </FullSizeImageFrame>
        );
    };

    const handleScroll = (direction: ScrollDirection) => {
        const list = imagesListRef.current;
        if (list) {
            const scrollIncrement = list.offsetWidth; // Scroll by visible width
            if (direction === ScrollDirection.Left) {
                const newScrollPos = list.scrollLeft - scrollIncrement;
                list.scroll({ behavior: 'smooth', left: newScrollPos });
                setShowLeftArrow(newScrollPos > 0);
                setShowRightArrow(true);
            } else {
                const newScrollPos = list.scrollLeft + scrollIncrement;
                list.scroll({ behavior: 'smooth', left: newScrollPos });
                setShowLeftArrow(true);
                setShowRightArrow(newScrollPos < list.scrollWidth - list.clientWidth);
            }
        }
    };

    const renderMediaGallery = () => {
        if (imagesAndVideos.length < 2) return null;
        // items should have a minimum size of 48px and should get slightly bigger by screen size (5% of the container width)
        const minItemHeight = 48;
        const calculatedHeight = containerSize.width * 0.05;
        const height = calculatedHeight > minItemHeight ? calculatedHeight : minItemHeight;
        const width = height * (16 / 9);
        const mediaDimensions = { height, width };

        return (
            <Gallery>
                <ImagesList ref={imagesListRef}>
                    {imagesAndVideos.map((mediaItem, index) => {
                        const isVideo = ReactPlayer.canPlay(mediaItem.url);
                        const isSelected = mediaInFullSize?.url === mediaItem.url;
                        return (
                            <GalleryItem
                                key={'media_' + index}
                                component='button'
                                type='button'
                                // Every thumbnail shares the same generic alt text, so the name has
                                // to carry the position -- otherwise the buttons are all alike.
                                // Once post media carries its own description, prefer it over the generic text.
                                aria-label={t_a11y('show_media', {
                                    position: index + 1,
                                    total: imagesAndVideos.length
                                })}
                                aria-current={isSelected}
                                isSelected={isSelected}
                                onClick={() => setMediaInFullSize(mediaItem)}
                            >
                                {isVideo ? (
                                    <GalleryVideo
                                        url={mediaItem.url}
                                        {...mediaDimensions}
                                        light
                                        previewTabIndex={null}
                                    />
                                ) : (
                                    <GalleryImage
                                        priority
                                        src={mediaItem.url}
                                        alt={t_a11y('post_image')}
                                        {...mediaDimensions}
                                    />
                                )}
                            </GalleryItem>
                        );
                    })}
                </ImagesList>
                {showLeftArrow && (
                    <ArrowContainer arrow={'left'}>
                        <IconButton
                            aria-label={t_a11y('scroll_images_left')}
                            icon={<ArrowLeftIcon />}
                            onClick={() => handleScroll(ScrollDirection.Left)}
                        />
                    </ArrowContainer>
                )}
                {showRightArrow && (
                    <ArrowContainer arrow={'right'}>
                        <IconButton
                            aria-label={t_a11y('scroll_images_right')}
                            icon={<ArrowRightIcon />}
                            onClick={() => handleScroll(ScrollDirection.Right)}
                        />
                    </ArrowContainer>
                )}
            </Gallery>
        );
    };

    const renderFilesAndLinks = () =>
        filesAndLinks.length > 0 && (
            <Stack>
                {filesAndLinks.map((media, index) => {
                    const isLink = isWebLink(media);
                    const displayName = getUploadName(
                        media,
                        isLink ? UploadType.Weblink : UploadType.Document
                    );
                    const icon = isLink ? <Link /> : <DescriptionOutlined />;
                    return (
                        <TextButton
                            key={'media_file_' + index}
                            icon={icon}
                            label={displayName}
                            onClick={() => openInNewTab(media)}
                            sx={{ width: 'fit-content' }}
                        />
                    );
                })}
            </Stack>
        );

    return (
        <PostContainer breakpoint={breakpoint}>
            {author && (
                <Row gap={2} stretch>
                    <Row gap={2}>
                        <ProfilePicture
                            backgroundColor={colors.surfaceContainerHigh}
                            imageUrl={author.profilePicture?.url}
                        />
                        <Column>
                            <AuthorName>{author.username}</AuthorName>
                            <TimeDistance>
                                {post.date ? formatDate(new Date(post.date)) : ''}
                            </TimeDistance>
                        </Column>
                    </Row>
                    {(handleDeletePost || onApprovePost) && (
                        <Row>
                            {handleDeletePost && (
                                <IconButton
                                    aria-label={t_a11y('delete_post')}
                                    icon={<Delete />}
                                    onClick={() => handleDeletePost(post.id, sectionId)}
                                />
                            )}
                            {onApprovePost && (
                                <TextButton
                                    sx={{ maxHeight: 32 }}
                                    label={t_general('approve')}
                                    icon={<Check />}
                                    onClick={() => onApprovePost(post.id, sectionId)}
                                />
                            )}
                        </Row>
                    )}
                </Row>
            )}

            {renderFullSizeMedia()}
            {renderMediaGallery()}
            <Stack>
                <PostTitle>{translatedTitle}</PostTitle>
                <PostText>{translatedText}</PostText>
            </Stack>
            {renderFilesAndLinks()}
            <PostCommentSection
                post={post}
                tabId={tabId}
                bbId={bbId}
                containerId={containerId}
                sectionId={sectionId}
                shouldTranslatePost={shouldTranslatePost}
                translationLanguage={translationLanguage}
            />
            {indexInSlider !== undefined && (
                <MediaSlider
                    open={indexInSlider !== undefined}
                    initialIndex={indexInSlider}
                    media={createUploadedMediaElement(imagesAndVideos)}
                    onClose={() => setIndexInSlider(undefined)}
                />
            )}
            <SMASCHSnackbar
                isOpen={hasTranslationError}
                toggleIsOpen={() => clearTranslationErrors()}
                message={t_general('translation_error')}
                contentPropsSx={{ backgroundColor: colors.error }}
            />
        </PostContainer>
    );
};

export { PostBoardPost };
