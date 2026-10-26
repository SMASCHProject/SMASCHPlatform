import { FileDownload } from '@mui/icons-material';
import { Stack, StackProps } from '@mui/material';
import { useSectionLink, useToggle } from '../../../../hooks';
import { Body1, WrapContainer } from '../../../../styles';
import { UploadedMedia, UploadType } from '../../../../types';
import { BBDocumentDownload } from '../../../../types/BuildingBlock';
import { renderFileSize } from '../../../../utils';
import { QRCodeModal } from '../../qr-code-modal/QRCodeModal';
import { BuildingBlockIntroduction } from '../components/BuildingBlockIntroduction';
import { BuildingBlockWrapper } from '../styles';
import { DocumentDownloadContainer, Filename } from './styles';

interface Props extends StackProps {
    block: BBDocumentDownload;
}

export const BuildingBlockDocumentDownload = ({ block }: Props) => {
    const [showQrCodeModal, toggleQRCodeModal] = useToggle(false);
    const blockId = 'document_download_' + block.id;
    const sectionLink = useSectionLink(blockId);

    const renderMediaDownload = (
        media: UploadedMedia<UploadType.Image | UploadType.Document | UploadType.Video>
    ) => {
        const { documentId, name, size } = media;

        return (
            <DocumentDownloadContainer
                key={documentId}
                component='a'
                href={media.url}
                download={name ?? ''}
                target='_blank'
                rel='noopener'
            >
                <FileDownload />
                <Stack>
                    {name && <Filename>{name}</Filename>}
                    {size && <Body1>{renderFileSize(size)}</Body1>}
                </Stack>
            </DocumentDownloadContainer>
        );
    };
    return (
        <>
            <BuildingBlockWrapper id={blockId}>
                <BuildingBlockIntroduction
                    {...block}
                    openQRCodeModal={() => toggleQRCodeModal(true)}
                />

                <WrapContainer gap={2}>{block.media.map(renderMediaDownload)}</WrapContainer>
            </BuildingBlockWrapper>

            <QRCodeModal
                isOpen={showQrCodeModal}
                close={() => toggleQRCodeModal(false)}
                sectionLink={sectionLink}
            />
        </>
    );
};
