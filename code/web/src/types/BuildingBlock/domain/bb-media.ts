import { UploadedMedia, UploadType } from '../../Upload';
import { BuildingBlockBase, BuildingBlockType } from '../domain/building-block';

interface BBMedia extends BuildingBlockBase {
    type: BuildingBlockType.Media;
    subtitle?: string | null;
    media: UploadedMedia<UploadType.Image | UploadType.Video>[];
}

export type { BBMedia };
