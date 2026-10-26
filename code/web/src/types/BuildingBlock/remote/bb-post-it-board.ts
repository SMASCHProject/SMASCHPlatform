import { StrapiComponent } from '../../General';
import { RFile } from '../../Upload';
import { RUser } from '../../User';
import { RUserGeneratedContent } from '../../UserGeneratedContent';
import { BuildingBlockType } from '../domain/building-block';
import { RBBContainerSettings, RBuildingBlockBase } from './building-block';

interface RPostIt extends StrapiComponent {
    postItText?: RUserGeneratedContent | null;
    author?: RUser | null;
    imageUrl?: string | null;
    isApproved: boolean | null;
}

interface RPostItSection extends StrapiComponent {
    sectionTitle: string | null;
    post_its?: RPostIt[] | null;
}

interface RPostItContainer extends StrapiComponent {
    containerTitle: string | null;
    containerDescription: string | null;
    postItSections?: RPostItSection[] | null;
    settings?: RBBContainerSettings | null;
}

interface RBBPostItBoard extends RBuildingBlockBase {
    __component: BuildingBlockType.PostItBoard;
    isTogether: boolean | null;
    postItContainer?: RPostItContainer[];
}

export type { RBBPostItBoard, RPostItContainer, RPostItSection, RPostIt };
