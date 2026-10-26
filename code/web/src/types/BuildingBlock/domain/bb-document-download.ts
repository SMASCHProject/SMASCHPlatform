import { UploadedMedia, UploadType } from '../../Upload';
import { BuildingBlockBase, BuildingBlockType } from '../domain';

interface BBDocumentDownload extends BuildingBlockBase {
    type: BuildingBlockType.DocumentDownload;
    media: UploadedMedia<UploadType.Image | UploadType.Video | UploadType.Document>[];
}

export type { BBDocumentDownload };
