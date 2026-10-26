import { StrapiComponent } from '../../General';
import { BuildingBlockType } from '../domain';
import { BuildingBlockBase } from './building-block';

interface TimelinePoint extends StrapiComponent {
    textLeft: string;
    textRight: string;
}

interface BBTimeline extends BuildingBlockBase {
    type: BuildingBlockType.Timeline;
    timelinePoint: TimelinePoint[];
}

export type { BBTimeline };
