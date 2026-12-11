import { FileDownloadDone, HighlightOff, Message } from '@mui/icons-material';
import { Checkbox } from '@mui/material';
import { useTranslations } from 'next-intl';
import { IconButton, TextButton } from '..';
import { Body2, Row } from '../../styles';
import { FileToUpload, MixedMedia } from '../../types/Upload';
import {
    formatBytes,
    getMixedMediaFileSize,
    isFileToUpload,
    isUploadedMedia,
    isVideo,
    mixedMediaIsLink,
    openInNewTab
} from '../../utils';
import { FileListItem, FileName, FileSize, LinkName } from './styles';

type Props = {
    uploads: MixedMedia[];
    withDescription: boolean;
    withSource: boolean;
    onEditFileInfo: (id: number) => void;
    onRemoveItem: (id: number) => void;
    onToggle360?: (id: number) => void;
};

const FileList = ({
    uploads,
    withDescription,
    withSource,
    onEditFileInfo,
    onRemoveItem,
    onToggle360
}: Props) => {
    const t = useTranslations('file_upload');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');

    const withAdditionalInfo = withDescription || withSource;

    const infoButtonLabel =
        withDescription && withSource
            ? t('add_file_desc_and_source')
            : withDescription
              ? t('add_file_description')
              : withSource
                ? t('add_file_source')
                : '';

    const isVideoUpload = (media: MixedMedia) =>
        isFileToUpload(media) && isVideo(media.data as File | Blob);

    const getMediaName = (media: MixedMedia): string => {
        if (mixedMediaIsLink(media)) return isUploadedMedia(media) ? media.url : String(media.data);
        const name = isUploadedMedia(media) ? media.name : (media as FileToUpload).name;
        return name ?? '';
    };

    const renderFileName = (media: MixedMedia) => {
        if (mixedMediaIsLink(media))
            return (
                <LinkName
                    onClick={() =>
                        openInNewTab(isUploadedMedia(media) ? media.url : (media.data as string))
                    }
                >
                    {isUploadedMedia(media) ? media.url : (media.data as string)}
                </LinkName>
            );
        else if (isFileToUpload(media))
            return (
                <>
                    <FileName>{(media as FileToUpload).name}</FileName>
                    <FileSize>{formatBytes(getMixedMediaFileSize(media))}</FileSize>
                </>
            );
        else if (isUploadedMedia(media))
            return (
                <>
                    <FileName>{media.name}</FileName>
                    <FileSize>{formatBytes(getMixedMediaFileSize(media))}</FileSize>
                </>
            );
    };
    return (
        <>
            {uploads.map((upload) => (
                <FileListItem
                    key={isUploadedMedia(upload) ? upload.uniqueMediaId : upload.id}
                    hasDescriptionColumn={withAdditionalInfo}
                    isFile={!mixedMediaIsLink(upload)}
                    has360Column={!!onToggle360}
                >
                    <FileDownloadDone sx={{ mr: 2 }} />

                    {renderFileName(upload)}
                    {onToggle360 &&
                        (isVideoUpload(upload) ? (
                            <Row alignItems='center'>
                                <Checkbox
                                    size='small'
                                    checked={!!(upload as FileToUpload).is360}
                                    onChange={() => onToggle360(upload.id)}
                                    slotProps={{
                                        input: {
                                            'aria-label': t_a11y('mark_as_360', {
                                                name: getMediaName(upload)
                                            })
                                        }
                                    }}
                                />
                                <Body2>360°</Body2>
                            </Row>
                        ) : (
                            <span />
                        ))}
                    {withAdditionalInfo ? (
                        upload.description || upload.source ? (
                            <IconButton
                                aria-label={t_a11y('edit_file_info', {
                                    name: getMediaName(upload)
                                })}
                                icon={<Message />}
                                onClick={() => onEditFileInfo(upload.id)}
                            />
                        ) : (
                            <TextButton
                                label={infoButtonLabel}
                                onClick={() => onEditFileInfo(upload.id)}
                            />
                        )
                    ) : null}
                    <IconButton
                        aria-label={t_a11y('remove_file', { name: getMediaName(upload) })}
                        icon={<HighlightOff />}
                        onClick={() => onRemoveItem(upload.id)}
                    />
                </FileListItem>
            ))}
        </>
    );
};

export { FileList };
