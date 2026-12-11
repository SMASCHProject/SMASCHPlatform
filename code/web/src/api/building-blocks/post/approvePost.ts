'use server';

import { Endpoint } from '../../../../constants';
import { getCurrentUserToken } from '../../../auth/authSession';
import { Locale } from '../../../dictionaries';
import { PostSection, RPostSection } from '../../../types/BuildingBlock';
import { mapPostSection } from '../../../types/BuildingBlock/mapping/mapBBPostBoard';
import { putToCMS } from '../../putToCMS';

type RApprovePostData = {
    locale: Locale;
    tabId: string;
    bbId: number;
    containerId: number;
    sectionId: number;
    postId: number;
};

const approvePost = async (
    data: RApprovePostData
): Promise<{ postSection: PostSection | null; error?: string }> => {
    try {
        const jwt = await getCurrentUserToken();
        if (!jwt) return { postSection: null, error: 'No JWT' };

        const res = await putToCMS<RPostSection>({
            endpoint: Endpoint.APPROVE_POST,
            jwt,
            body: JSON.stringify(data)
        });

        if (res.data) return { postSection: mapPostSection(res.data) };
        else {
            return { postSection: null, error: res.error?.message };
        }
    } catch (error) {
        return { postSection: null, error: 'An error occurred while approving post' };
    }
};

export { approvePost };
