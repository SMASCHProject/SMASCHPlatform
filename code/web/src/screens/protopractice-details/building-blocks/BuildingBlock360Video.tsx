'use client';

import { StackProps } from '@mui/material';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import { UploadFile } from '@mui/icons-material';
import { upload360Video } from '../../../api/building-blocks/video360/upload360Video';
import { SMASCHSnackbar, TextButton, Video360Player } from '../../../components';
import { useSectionLink, useTheme, useToggle } from '../../../hooks';
import { getLogger } from '../../../logger/logger';
import { Body2 } from '../../../styles';
import { BB360Video } from '../../../types/BuildingBlock';
import { ProtopracticePOV } from '../../../types/Protopractice';
import { FileUploadError, UploadPurpose } from '../../../types/Upload';
import { formatBytes } from '../../../utils';
import { validateFile } from '../../../utils/files';
import { getAllowedMimeTypes, getMaxFileBytes } from '../../../utils/uploadPolicy';
import { QRCodeModal } from '../qr-code-modal/QRCodeModal';
import { BuildingBlockIntroduction } from './components/BuildingBlockIntroduction';
import { BuildingBlockWrapper, UploadArea } from './styles';

const logger = getLogger('buildingBlock360Video');

interface Props extends StackProps {
    block: BB360Video;
    pov: ProtopracticePOV;
    tabId: string;
    ppDocumentId: string;
}

export const BuildingBlock360Video = ({ block, pov, tabId, ppDocumentId }: Props) => {
    const { video, poster, initialPitch, initialYaw, autoRotate, id } = block;
    const blockId = '360video_' + id;
    const sectionLink = useSectionLink(blockId);
    const [showQrCodeModal, toggleQRCodeModal] = useToggle(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();
    const locale = useLocale();
    const t = useTranslations('file_upload');
    const t_general = useTranslations('general');
    const t_error = useTranslations('error');
    const { colors } = useTheme();

    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | undefined>();
    const [fileValidationError, setFileValidationError] = useState<FileUploadError | undefined>();
    // The rejected file never reaches state, so its name is kept separately for the message
    const [rejectedFileName, setRejectedFileName] = useState('');

    const canEdit = pov === ProtopracticePOV.Admin || pov === ProtopracticePOV.Member;

    const handleUploadClick = () => {
        if (canEdit && !isUploading) {
            fileInputRef.current?.click();
        }
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Reset validation error
        setFileValidationError(undefined);
        setRejectedFileName(file.name);

        // Validate the file (video type, size)
        const isValid = await validateFile(file, 0, UploadPurpose.Video360, setFileValidationError);

        if (!isValid) {
            return;
        }

        setIsUploading(true);
        setUploadError(undefined);

        try {
            const formData = new FormData();
            formData.append('locale', locale);
            formData.append('tabId', tabId);
            formData.append('blockId', String(id));
            formData.append('ppDocumentId', ppDocumentId);
            formData.append('videoFile', file);

            const result = await upload360Video(formData);

            if (result.success) {
                router.refresh();
            } else {
                setUploadError(result.error || t_error('title'));
            }
        } catch (error) {
            logger.error({ err: error, blockId, tabId }, 'Could not upload 360 video');
            setUploadError(t_error('title'));
        } finally {
            setIsUploading(false);
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const renderUploadArea = () => (
        <UploadArea>
            <input
                type='file'
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept={getAllowedMimeTypes(UploadPurpose.Video360).join(',')}
                onChange={handleFileChange}
                disabled={!canEdit || isUploading}
            />
            <UploadFile sx={{ width: 48, height: 48, color: colors.text }} />
            <TextButton
                label={t('upload_file')}
                onClick={handleUploadClick}
                disabled={!canEdit || isUploading}
            />
            <Body2 sx={{ color: colors.onSurfaceDim }}>
                {`${t_general('valid_file_type')}:  .mp4 .wbm .mov`}
            </Body2>
        </UploadArea>
    );

    const renderVideoPlayer = () => (
        <Video360Player
            videoUrl={video!.url}
            posterUrl={poster?.url}
            initialPitch={initialPitch}
            initialYaw={initialYaw}
            autoRotate={autoRotate}
        />
    );

    return (
        <>
            <BuildingBlockWrapper id={blockId}>
                <BuildingBlockIntroduction
                    {...block}
                    openQRCodeModal={() => toggleQRCodeModal(true)}
                />
                {video ? renderVideoPlayer() : renderUploadArea()}
            </BuildingBlockWrapper>
            <QRCodeModal
                isOpen={showQrCodeModal}
                close={() => toggleQRCodeModal(false)}
                sectionLink={sectionLink}
            />
            <SMASCHSnackbar
                isOpen={!!uploadError || !!fileValidationError}
                toggleIsOpen={() => {
                    setUploadError(undefined);
                    setFileValidationError(undefined);
                }}
                message={
                    fileValidationError
                        ? // filesize_error and filetype_error carry placeholders -- without them
                          // next-intl renders the key instead of the message
                          t(fileValidationError, {
                              filename: rejectedFileName,
                              maxFileSize: formatBytes(getMaxFileBytes(UploadPurpose.Video360))
                          })
                        : uploadError || t_error('title')
                }
                contentPropsSx={{ backgroundColor: colors.error }}
            />
        </>
    );
};
