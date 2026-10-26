import { StrapiComponent } from '../../General';
import { RUser } from '../../User';
import { RUserGeneratedContent } from '../../UserGeneratedContent';
import { BuildingBlockType } from '../domain/building-block';
import { RAnswer } from './bb-reflection-questions';
import { RBBContainerSettings, RBuildingBlockBase } from './building-block';

interface RPostMedia extends StrapiComponent {
    url: string;
    is360?: boolean | null;
}

interface RPost extends StrapiComponent {
    postTitle?: RUserGeneratedContent | null;
    postText?: RUserGeneratedContent | null;
    author?: RUser | null;
    media?: RPostMedia[] | null;
    links?: string | null;
    isApproved: boolean;
    comments?: RAnswer[];
    date?: string | null;
}

interface RPostSection extends StrapiComponent {
    sectionTitle: string | null;
    posts: RPost[];
}

interface RPostContainer extends StrapiComponent {
    containerTitle: string | null;
    containerDescription: string | null;
    postSections?: RPostSection[] | null;
    settings?: RBBContainerSettings | null;
}

interface RBBPostBoard extends RBuildingBlockBase {
    __component: BuildingBlockType.PostBoard;
    isTogether: boolean;
    postContainer: RPostContainer[];
}

export type { RBBPostBoard, RPostContainer, RPostSection, RPost, RPostMedia };
