import { UploadedMedia, UploadType } from '../../Upload';
import { BuildingBlockBase, BuildingBlockType } from './building-block';

interface BB360Video extends BuildingBlockBase {
    type: BuildingBlockType.Video360;
    video?: UploadedMedia<UploadType.Video>;
    poster?: UploadedMedia<UploadType.Image>;
    initialPitch: number;
    initialYaw: number;
    autoRotate: boolean;
}

export type { BB360Video };
