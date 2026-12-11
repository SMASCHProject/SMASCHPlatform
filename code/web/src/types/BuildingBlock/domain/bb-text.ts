import { BuildingBlockBase, BuildingBlockType } from './building-block';

interface BBText extends BuildingBlockBase {
    type: BuildingBlockType.Text;
}

export type { BBText };
