import { RFile } from '../../Upload';
import { BuildingBlockType } from '../domain';
import { RBuildingBlockBase } from './building-block';

interface RBBDocumentDownload extends RBuildingBlockBase {
    __component: BuildingBlockType.DocumentDownload;
    media: RFile[] | null;
}

export type { RBBDocumentDownload };
