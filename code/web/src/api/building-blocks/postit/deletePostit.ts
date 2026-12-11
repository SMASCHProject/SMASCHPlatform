'use server';

import { Endpoint } from '../../../../constants';
import { requireCurrentUserToken } from '../../../auth/authSession';
import { Locale } from '../../../dictionaries';
import { DeleteResult } from '../../../types';
import { RPostIt } from '../../../types/BuildingBlock';
import { deleteFromCMS } from '../../deleteFromCMS';

type RDeletePostitData = {
    locale: Locale;
    tabId: string;
    bbId: number;
    containerId: number;
    sectionId: number;
    postItId: number;
};

const deletePostItFromBoard = async (data: RDeletePostitData): Promise<DeleteResult> => {
    try {
        const jwt = await requireCurrentUserToken();

        const { success, error } = await deleteFromCMS<RPostIt>({
            endpoint: Endpoint.DELETE_POSTIT,
            jwt,
            queryOptions: {
                // Without the locale the CMS reads the tab in the default locale, while the ids
                // below are those of the locale on screen -- Strapi gives localized components ids
                // of their own, so the delete then failed with a 404 in every other language.
                locale: data.locale,
                tabId: data.tabId.toString(),
                bbId: data.bbId.toString(),
                containerId: data.containerId.toString(),
                sectionId: data.sectionId.toString(),
                postItId: data.postItId.toString()
            }
        });

        if (error) return { success, error: error.message };
        else return { success };
    } catch (error) {
        return { success: false, error: 'An error occurred while deleting postit' };
    }
};

export { deletePostItFromBoard };
