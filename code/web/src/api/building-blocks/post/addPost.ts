'use server';

import { Endpoint } from '../../../../constants';
import { getCurrentUserToken } from '../../../auth/authSession';
import { PostSection, RPost, RPostSection } from '../../../types/BuildingBlock';
import { mapPostSection } from '../../../types/BuildingBlock/mapping/mapBBPostBoard';
import { postToCMS } from '../../postToCMS';
import { Locale } from '../../../dictionaries';

type RCreatePostData = {
    locale: Locale;
    tabId: string;
    bbId: number;
    containerId: number;
    sectionId: number;
    authorId: number;
    post: Partial<RPost>;
};

const addPostToBoard = async (
    data: RCreatePostData
): Promise<{ postSection: PostSection | null; error?: string }> => {
    try {
        const jwt = await getCurrentUserToken();
        if (!jwt) return { postSection: null, error: 'No JWT' };

        const res = await postToCMS<RPostSection>({
            endpoint: Endpoint.POST_POST,
            jwt,
            body: JSON.stringify(data)
        });

        if (res.data) return { postSection: mapPostSection(res.data) };
        else
            return {
                postSection: null,
                error: res.error?.message
            };
    } catch (error) {
        return { postSection: null, error: 'An error occurred while adding post' };
    }
};

export { addPostToBoard };
