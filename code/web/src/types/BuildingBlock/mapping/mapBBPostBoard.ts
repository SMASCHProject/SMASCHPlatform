import { getLogger } from '../../../logger/logger';
import { mapAuthor } from '../../User';
import { mapUserGeneratedContent } from '../../UserGeneratedContent';
import {
    BBPostBoard,
    Post,
    PostContainer,
    PostMedia,
    PostSection,
    defaultContainerSettings
} from '../domain';
import { RBBPostBoard, RPost, RPostContainer, RPostMedia, RPostSection } from '../remote';
import { mapAnswers } from './mapBBReflectionQuestions';

const logger = getLogger('mapping');

const isDev = process.env.APP_ENV === 'development';
const domain = isDev ? process.env.STRAPI_BASE_URL : process.env.STRAPI_PRODUCTION_URL;

const mapPostMedia = (rMedia: RPostMedia): PostMedia => {
    const url = rMedia.url.startsWith('/') ? `${domain}${rMedia.url}` : `${domain}/${rMedia.url}`;
    return {
        url,
        is360: rMedia.is360 ?? undefined
    };
};

export const mapPost = (post: RPost): Post => {
    const { id, postTitle, postText, media, links, author, isApproved, comments, date } = post;

    // Backend sometimes returns media as a comma-separated string instead of an array
    const rawMedia: unknown = media;
    let mediaArray: PostMedia[];
    if (Array.isArray(rawMedia)) {
        mediaArray = (rawMedia as RPostMedia[]).map(mapPostMedia);
    } else if (typeof rawMedia === 'string' && rawMedia.length > 0) {
        mediaArray = rawMedia
            .split(', ')
            .filter(Boolean)
            .map((url: string) => {
                const fullUrl = url.startsWith('/') ? `${domain}${url}` : `${domain}/${url}`;
                return { url: fullUrl };
            });
    } else {
        mediaArray = [];
    }

    return {
        id,
        title: postTitle ? mapUserGeneratedContent(postTitle) : undefined,
        text: postText ? mapUserGeneratedContent(postText) : undefined,
        media: mediaArray,
        links: links ? links.split(', ') : [],
        author: mapAuthor(author),
        isApproved: !!isApproved,
        comments: mapAnswers(comments ?? []),
        date: date ?? undefined
    };
};

export const mapPostSection = (section: RPostSection): PostSection => {
    const { id, posts, sectionTitle } = section;
    return {
        id,
        sectionTitle: sectionTitle ?? undefined,
        posts: posts ? posts.map(mapPost) : []
    };
};
const mapPostContainer = (postContainer: RPostContainer): PostContainer => {
    const { id, containerTitle, containerDescription, postSections, settings } = postContainer;
    return {
        id,
        containerTitle: containerTitle ?? undefined,
        containerDescription: containerDescription ?? undefined,
        postSections: postSections ? postSections.map(mapPostSection) : [],
        settings: settings ?? defaultContainerSettings
    };
};

export const mapBBPostBoard = (buildingBlock: RBBPostBoard): BBPostBoard | undefined => {
    const { id, __component, blockTitle, blockDescription, isTogether, postContainer, showQrCode } =
        buildingBlock;

    if (!postContainer) {
        logger.error({ blockId: id }, 'Post board has no container');
        return undefined;
    }

    return {
        id,
        type: __component,
        blockTitle: blockTitle ?? undefined,
        blockDescription: blockDescription ?? undefined,
        isTogether: !!isTogether,
        postContainer: postContainer.map(mapPostContainer),
        showQrCode: !!showQrCode
    };
};
