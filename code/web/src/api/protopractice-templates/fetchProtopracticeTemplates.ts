'use server';

import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import { getLogger } from '../../logger/logger';
import { ApiResponse } from '../../types/General';
import {
    FetchProtopracticeTemplateInternalResponse,
    FetchProtopracticeTemplatesInternalResponse,
    mapProtopracticeTemplate,
    mapProtopracticeTemplates,
    ProtopracticeTemplatePopulation,
    ProtopracticeTemplateQueryOptions,
    RProtopracticeTemplate
} from '../../types/ProtopracticeTemplate';
import { StrapiQueryOptions } from '../../utils';
import { fetchFromCMS } from '../fetchFromCMS';
import { toFetchFailure } from '../helpers';

const logger = getLogger('fetchProtopracticeTemplates');

const fullProtopracticeTemplatePopulate = [
    'tabs',
    'tabs.localizations',
    'tabs.localizations.subtabs',
    'tabs.subtabs',
    'tabs.subtabs.localizations'
];

const addPopulateToQueryOptions = ({
    populateVariant,
    ...options
}: ProtopracticeTemplateQueryOptions): StrapiQueryOptions => {
    // A copy: pushing onto the caller's array would grow it with every call.
    const populate = Array.isArray(options.populate) ? [...options.populate] : [];

    if (populateVariant === ProtopracticeTemplatePopulation.Full)
        populate.push(...fullProtopracticeTemplatePopulate);

    return { ...options, populate };
};

const mapProtopracticeTemplatesResponse = (
    response: ApiResponse<RProtopracticeTemplate[] | null>
): FetchProtopracticeTemplatesInternalResponse => {
    const protopracticeResult = response.data;
    if (!protopracticeResult) {
        return {
            templates: [],
            error: response.error
        };
    }

    return {
        templates: mapProtopracticeTemplates(protopracticeResult)
    };
};

export const fetchProtopracticeTemplate = async (
    identifier: string,
    options?: Partial<ProtopracticeTemplateQueryOptions>
): Promise<FetchProtopracticeTemplateInternalResponse> => {
    try {
        const queryOptions = addPopulateToQueryOptions({
            populateVariant: ProtopracticeTemplatePopulation.Full,
            filters: { identifier },
            ...options
        });

        const jwt = (await getCurrentUserToken()) ?? '';

        const response = await fetchFromCMS<RProtopracticeTemplate[]>({
            endpoint: Endpoint.PROTOPRACTICE_TEMPLATES,
            queryOptions,
            jwt
        });

        if (response.error) return toFetchFailure(response.error);
        // The identifier is looked up by filter; an unknown one answers with an empty list, not a 404.
        if (response.data === null || response.data.length === 0) return { notFound: true };

        // The mapper drops an unusable template (and logs it); found but unusable is an error.
        const template = mapProtopracticeTemplate(response.data[0]);
        if (!template)
            return {
                error: {
                    message: `Protopractice template ${response.data[0].documentId} could not be mapped`
                }
            };

        return { template };
    } catch (error) {
        return {
            error: { message: `Couldn't fetch protopractice template ${identifier}: ${error}` }
        };
    }
};

export const fetchProtopracticeTemplates = async (
    options?: Partial<ProtopracticeTemplateQueryOptions>
): Promise<FetchProtopracticeTemplatesInternalResponse> => {
    try {
        const jwt = await getCurrentUserToken();

        if (!jwt) throw new Error('No API token');

        const queryOptions = addPopulateToQueryOptions({
            populateVariant: ProtopracticeTemplatePopulation.None,
            ...options
        });

        const response = await fetchFromCMS<RProtopracticeTemplate[]>({
            endpoint: Endpoint.PROTOPRACTICE_TEMPLATES,
            queryOptions,
            jwt
        });

        const mappedResponse = mapProtopracticeTemplatesResponse(response);
        if (mappedResponse.error)
            logger.error(
                { err: mappedResponse.error },
                'Could not map protopractice template response'
            );

        return mappedResponse;
    } catch (e) {
        return {
            templates: [],
            error: e as Error
        };
    }
};
