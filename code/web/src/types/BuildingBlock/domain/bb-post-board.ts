import { StrapiComponent } from '../../General';
import { Author } from '../../User';
import { UserGeneratedContent } from '../../UserGeneratedContent';
import {
    BuildingBlockBase,
    BuildingBlockContainerBase,
    BuildingBlockContainerSectionBase,
    BuildingBlockType
} from '../domain/building-block';
import { Answer } from './bb-reflection-questions';

interface PostMedia {
    url: string;
    is360?: boolean;
}

interface Post extends StrapiComponent {
    title?: UserGeneratedContent;
    text?: UserGeneratedContent;
    author?: Author;
    media: PostMedia[];
    links: string[];
    isApproved: boolean;
    comments: Answer[];
    date?: string;
}

interface PostSection extends BuildingBlockContainerSectionBase {
    posts: Post[];
}

interface PostContainer extends BuildingBlockContainerBase {
    postSections: PostSection[];
}

interface BBPostBoard extends BuildingBlockBase {
    type: BuildingBlockType.PostBoard;
    isTogether: boolean;
    postContainer: PostContainer[];
}

export type { BBPostBoard, PostContainer, PostSection, Post, PostMedia };
