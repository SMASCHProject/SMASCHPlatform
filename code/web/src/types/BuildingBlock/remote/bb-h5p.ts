import { BuildingBlockType } from '../domain/building-block';
import { RBuildingBlockBase } from './building-block';

interface RBBH5P extends RBuildingBlockBase {
    __component: BuildingBlockType.H5P;
    subtitle: string | null;
    content: string | null;
}

export type { RBBH5P };
