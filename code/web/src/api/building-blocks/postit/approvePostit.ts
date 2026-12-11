'use server';

import { Endpoint } from '../../../../constants';
import { getCurrentUserToken } from '../../../auth/authSession';
import { Locale } from '../../../dictionaries';
import { PostItSection, RPostItSection } from '../../../types/BuildingBlock';
import { mapPostItSection } from '../../../types/BuildingBlock/mapping/mapBBPostItBoard';
import { putToCMS } from '../../putToCMS';

type RApprovePostitData = {
    // Decides which tab the CMS reads. Strapi gives localized components ids of their own, so
    // without it the approval looks the ids below up in the default locale and misses them --
    // approving a post-it from en or pl quietly did nothing. Same fix as in deletePostit.
    locale: Locale;
    tabId: string;
    bbId: number;
    containerId: number;
    sectionId: number;
    postItId: number;
};

const approvePostIt = async (
    data: RApprovePostitData
): Promise<{ postItSection: PostItSection | null; error?: string }> => {
    try {
        const jwt = await getCurrentUserToken();
        if (!jwt) return { postItSection: null, error: 'No JWT' };

        const res = await putToCMS<RPostItSection>({
            endpoint: Endpoint.APPROVE_POSTIT,
            jwt,
            body: JSON.stringify(data)
        });

        if (res.data) return { postItSection: mapPostItSection(res.data) };
        else {
            return { postItSection: null, error: res.error?.message };
        }
    } catch (error) {
        return { postItSection: null, error: 'An error occurred while approving postit' };
    }
};

export { approvePostIt };
