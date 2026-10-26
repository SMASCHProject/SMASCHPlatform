import { StrapiComponent } from '../../General';
import { Author } from '../../User';
import { UserGeneratedContent } from '../../UserGeneratedContent';
import {
    BuildingBlockBase,
    BuildingBlockContainerBase,
    BuildingBlockContainerSectionBase,
    BuildingBlockType
} from '../domain/building-block';

interface PostIt extends StrapiComponent {
    postItText?: UserGeneratedContent;
    author?: Author;
    imageUrl?: string;
    isApproved: boolean;
}

interface PostItSection extends BuildingBlockContainerSectionBase {
    postIts: PostIt[];
}

interface PostItContainer extends BuildingBlockContainerBase {
    postItSections: PostItSection[];
}

interface BBPostItBoard extends BuildingBlockBase {
    type: BuildingBlockType.PostItBoard;
    isTogether: boolean;
    postItContainer: PostItContainer[];
}

export type { BBPostItBoard, PostItContainer, PostItSection, PostIt };
