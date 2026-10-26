import { getLogger } from '../../../logger/logger';
import { mapAuthor } from '../../User';
import { RBBPostItBoard, RPostItContainer, RPostIt, RPostItSection } from '../remote';
import {
    BBPostItBoard,
    defaultContainerSettings,
    PostIt,
    PostItContainer,
    PostItSection
} from '../domain';
import { mapUserGeneratedContent } from '../../UserGeneratedContent';

const logger = getLogger('mapping');

const isDev = process.env.APP_ENV === 'development';
const domain = isDev ? process.env.STRAPI_BASE_URL : process.env.STRAPI_PRODUCTION_URL;

/*
    the image url is a relative path, so we need to add the domain to the url
*/
export const mapPostIt = (postIt: RPostIt): PostIt => {
    const { id, postItText, imageUrl, author, isApproved } = postIt;
    if (imageUrl !== null && imageUrl !== undefined) {
        const url = imageUrl.replace(/^undefined\//, '');
        return {
            id,
            postItText: postItText ? mapUserGeneratedContent(postItText) : undefined,
            imageUrl: url.startsWith('/') ? `${domain}${url}` : `${domain}/${url}`,
            author: mapAuthor(author),
            isApproved: !!isApproved
        };
    } else {
        return {
            id,
            postItText: postItText ? mapUserGeneratedContent(postItText) : undefined,
            imageUrl: undefined,
            author: mapAuthor(author),
            isApproved: !!isApproved
        };
    }
};

export const mapPostItSection = (section: RPostItSection): PostItSection => {
    const { id, post_its, sectionTitle } = section;

    return {
        id,
        sectionTitle: sectionTitle ?? undefined,
        postIts: post_its ? post_its.map(mapPostIt) : []
    };
};
const mapPostItContainer = (postItContainer: RPostItContainer): PostItContainer => {
    const { id, containerTitle, containerDescription, postItSections, settings } = postItContainer;
    return {
        id,
        containerTitle: containerTitle ?? undefined,
        containerDescription: containerDescription ?? undefined,
        postItSections: postItSections ? postItSections.map(mapPostItSection) : [],
        settings: settings ?? defaultContainerSettings
    };
};
export const mapBBPostItBoard = (buildingBlock: RBBPostItBoard): BBPostItBoard | undefined => {
    const {
        id,
        __component,
        blockTitle,
        blockDescription,
        isTogether,
        postItContainer,
        showQrCode
    } = buildingBlock;

    if (!postItContainer) {
        logger.error({ blockId: id }, 'Post-it board has no container');
        return undefined;
    }

    return {
        id,
        type: __component,
        blockTitle: blockTitle ?? undefined,
        blockDescription: blockDescription ?? undefined,
        isTogether: !!isTogether,
        postItContainer: postItContainer ? postItContainer.map(mapPostItContainer) : [],
        showQrCode: !!showQrCode
    };
};
