'use server';

import { Endpoint } from '../../../../constants';
import { getCurrentUserToken } from '../../../auth/authSession';
import { Locale } from '../../../dictionaries';
import { getLogger } from '../../../logger/logger';
import { Post, RPost } from '../../../types/BuildingBlock';
import { mapPost } from '../../../types/BuildingBlock/mapping/mapBBPostBoard';
import { UserGeneratedContent } from '../../../types/UserGeneratedContent';
import { postToCMS } from '../../postToCMS';

const logger = getLogger('addComment');

type RCreateCommentData = {
    locale: Locale;
    tabId: string;
    bbId: number;
    containerId: number;
    sectionId: number;
    authorId: number;
    postId: number;
    comment: UserGeneratedContent;
};

const addCommentToPost = async (
    data: RCreateCommentData
): Promise<{ updatedPost: Post | null; error?: string }> => {
    try {
        const jwt = await getCurrentUserToken();
        if (!jwt) return { updatedPost: null, error: 'No JWT' };

        const res = await postToCMS<RPost>({
            endpoint: Endpoint.POST_COMMENT,
            jwt,
            body: JSON.stringify(data)
        });
        if (res.data) return { updatedPost: mapPost(res.data) };
        else
            return {
                updatedPost: null,
                error: res.error?.message
            };
    } catch (error) {
        logger.error({ err: error }, 'Could not add comment to post');
        return { updatedPost: null, error: 'An error occurred while adding comment' };
    }
};

export { addCommentToPost };
