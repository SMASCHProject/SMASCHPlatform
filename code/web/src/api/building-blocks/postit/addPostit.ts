'use server';

import { Endpoint } from '../../../../constants';
import { getCurrentUserToken } from '../../../auth/authSession';
import { Locale } from '../../../dictionaries';
import { PostItSection, RPostItSection } from '../../../types/BuildingBlock';
import { mapPostItSection } from '../../../types/BuildingBlock/mapping/mapBBPostItBoard';
import { UserGeneratedContent } from '../../../types/UserGeneratedContent';
import { postToCMS } from '../../postToCMS';

type RCreatePostitData = {
    locale: Locale;
    tabId: string;
    bbId: number;
    containerId: number;
    sectionId: number;
    authorId: number;
    postit: UserGeneratedContent | string;
    isApproved: boolean;
};

const addPostItToBoard = async (
    data: RCreatePostitData
): Promise<{ postItSection: PostItSection | null; error?: string }> => {
    try {
        const jwt = await getCurrentUserToken();

        if (!jwt) return { postItSection: null, error: 'No JWT' };

        const res = await postToCMS<RPostItSection>({
            endpoint: Endpoint.POST_POSTIT,
            jwt,
            body: JSON.stringify(data)
        });

        if (res.data) return { postItSection: mapPostItSection(res.data) };
        else {
            return { postItSection: null, error: res.error?.message };
        }
    } catch (error) {
        return { postItSection: null, error: 'An error occurred while adding postit' };
    }
};

export { addPostItToBoard };
