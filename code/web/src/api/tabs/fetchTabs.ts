'use server';

import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import { getLogger } from '../../logger/logger';
import { ApiResponse } from '../../types/General';
import { FetchTabsInternalResponse, mapTabs, RTab } from '../../types/Tab';
import { StrapiQueryOptions } from '../../utils';
import { fetchFromCMS } from '../fetchFromCMS';

const logger = getLogger('fetchTabs');

const mapTabResponse = (response: ApiResponse<RTab[] | null>): FetchTabsInternalResponse => {
    const tabResult = response.data;
    if (!tabResult) {
        return {
            tabs: [],
            error: response.error
        };
    }

    return { tabs: mapTabs(tabResult) };
};

export const fetchTabs = async (
    options?: Partial<StrapiQueryOptions>
): Promise<FetchTabsInternalResponse> => {
    try {
        const jwt = await getCurrentUserToken();

        if (!jwt) throw new Error('No API token');

        // No populate: the CMS sets it for every tab read (the building-block registry's paths,
        // `CONTENT_POPULATE` in its tab controller) and ignores what the caller sends.
        const response = await fetchFromCMS<RTab[]>({
            endpoint: Endpoint.TABS,
            queryOptions: options,
            jwt
        });

        const mappedResponse = mapTabResponse(response);
        if (mappedResponse.error)
            logger.error({ err: mappedResponse.error }, 'Could not fetch tabs');

        return mappedResponse;
    } catch (e) {
        return {
            tabs: [],
            error: e as Error
        };
    }
};
