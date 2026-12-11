import { RFile } from '../../Upload';
import { BuildingBlockType } from '../domain/building-block';
import { RBuildingBlockBase } from './building-block';

interface RBBMedia extends RBuildingBlockBase {
    __component: BuildingBlockType.Media;
    subtitle: string | null;
    media?: null | RFile | RFile[];
}

export type { RBBMedia };
