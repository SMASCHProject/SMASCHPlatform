import { StrapiComponent } from '../../General';
import { BuildingBlockType } from '../domain';
import { RBuildingBlockBase } from './building-block';

interface RTimelinePoint extends StrapiComponent {
    textLeft: string | null;
    textRight: string | null;
}

interface RBBTimeline extends RBuildingBlockBase {
    __component: BuildingBlockType.Timeline;
    timelinePoint: RTimelinePoint[];
}

export type { RBBTimeline };
