import { BuildingBlockBase, BuildingBlockType } from '../domain/building-block';

interface BBH5P extends BuildingBlockBase {
    type: BuildingBlockType.H5P;
    subtitle?: string;
    content?: string;
}

export type { BBH5P };
