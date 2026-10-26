import { RFile } from '../../Upload';
import { BuildingBlockType } from '../domain/building-block';
import { RBuildingBlockBase } from './building-block';

interface RBB360Video extends RBuildingBlockBase {
    __component: BuildingBlockType.Video360;
    video: RFile | null;
    poster: RFile | null;
    initialPitch: number | null;
    initialYaw: number | null;
    autoRotate: boolean | null;
}

export type { RBB360Video };
