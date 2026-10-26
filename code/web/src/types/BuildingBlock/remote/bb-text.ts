import { BuildingBlockType } from '../domain/building-block';
import { RBuildingBlockBase } from './building-block';

interface RBBText extends RBuildingBlockBase {
    __component: BuildingBlockType.Text;
}

export type { RBBText };
