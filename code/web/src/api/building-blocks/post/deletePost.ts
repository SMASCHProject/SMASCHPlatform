'use server';

import { Endpoint } from '../../../../constants';
import { getCurrentUserToken } from '../../../auth/authSession';
import { Locale } from '../../../dictionaries';
import { DeleteResult } from '../../../types';
import { RPost } from '../../../types/BuildingBlock';
import { deleteFromCMS } from '../../deleteFromCMS';

type RDeletePostdata = {
    locale: Locale;
    tabId: string;
    bbId: number;
    containerId: number;
    sectionId: number;
    postId: number;
};

const deletePostFromBoard = async (data: RDeletePostdata): Promise<DeleteResult> => {
    try {
        const jwt = await getCurrentUserToken();
        if (!jwt) return { success: false, error: 'No JWT' };

        const { success, error } = await deleteFromCMS<RPost>({
            endpoint: Endpoint.DELETE_POST,
            jwt,
            queryOptions: {
                locale: data.locale,
                tabId: data.tabId.toString(),
                bbId: data.bbId.toString(),
                containerId: data.containerId.toString(),
                sectionId: data.sectionId.toString(),
                postId: data.postId.toString()
            }
        });

        if (error) return { success, error: error.message };
        else return { success };
    } catch (error) {
        return { success: false, error: 'An error occurred while deleting post' };
    }
};

export { deletePostFromBoard };
