import { mapRFiles } from '../../../api/helpers';
import { isUploadedFile } from '../../../utils';
import { BBDocumentDownload } from '../domain';
import { RBBDocumentDownload } from '../remote';

export const mapBBDocumentDownload = (buildingBlock: RBBDocumentDownload): BBDocumentDownload => {
    const { id, blockTitle, __component, blockDescription, showQrCode, media } = buildingBlock;
    return {
        id,
        type: __component,
        blockTitle: blockTitle ?? undefined,
        blockDescription: blockDescription ?? undefined,
        media: mapRFiles(media).filter(isUploadedFile),
        showQrCode: !!showQrCode
    };
};
