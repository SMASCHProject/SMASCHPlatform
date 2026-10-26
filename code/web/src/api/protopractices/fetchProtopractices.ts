'use server';

import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import { getLogger } from '../../logger/logger';
import { ApiResponse } from '../../types/General';
import {
    FetchProtopracticeInternalResponse,
    FetchProtopracticesInternalResponse,
    mapProtopractice,
    mapProtopractices,
    Protopractice,
    ProtopracticePopulation,
    ProtopracticeQueryOptions,
    RProtopractice
} from '../../types/Protopractice';
import { StrapiQueryOptions } from '../../utils';
import { fetchFromCMS } from '../fetchFromCMS';
import { toFetchFailure } from '../helpers';

const logger = getLogger('fetchProtopractices');

const fullProtopracticePopulate = [
    'base',
    'base.owners',
    'base.members',
    'base.schools',
    'base.schools.members',
    'template',
    'tabs',
    'tabs.subtabs',
    'tabs.localizations',
    'tabs.localizations.subtabs',
    'tabs.subtabs.localizations'
];

const basicProtopracticePopulate = ['base', 'base.owners', 'base.schools', 'template'];

const addPopulateToQueryOptions = ({
    populateVariant,
    ...options
}: ProtopracticeQueryOptions): StrapiQueryOptions => {
    // A copy: pushing onto the caller's array would grow it with every call.
    const populate = Array.isArray(options.populate) ? [...options.populate] : [];

    switch (populateVariant) {
        case ProtopracticePopulation.Full:
            populate.push(...fullProtopracticePopulate);
            break;
        case ProtopracticePopulation.Basic:
        default:
            populate.push(...basicProtopracticePopulate);

            break;
    }

    return { ...options, populate };
};

/**
 * Narrows the caller's query to a scope (a user's or a school's protopractices). The scope is
 * combined with the caller's filters, never replaced by them.
 */
const withScope = (
    scope: StrapiQueryOptions['filters'],
    { filters, ...options }: StrapiQueryOptions
): StrapiQueryOptions => ({
    ...options,
    filters: filters ? { $and: [scope, filters] } : scope
});

const mapProtopracticeResponse = (
    response: ApiResponse<RProtopractice[] | null>
): FetchProtopracticesInternalResponse => {
    const protopracticeResult = response.data;
    if (!protopracticeResult) {
        return {
            protopractices: [],
            error: response.error
        };
    }

    return {
        protopractices: mapProtopractices(protopracticeResult)
    };
};
export const fetchProtopractice = async (
    protopracticeId: string,
    options?: Partial<ProtopracticeQueryOptions>
): Promise<FetchProtopracticeInternalResponse> => {
    try {
        const queryOptions = addPopulateToQueryOptions(
            options ?? { populateVariant: ProtopracticePopulation.Basic }
        );

        const jwt = await getCurrentUserToken();
        if (!jwt) return { error: { message: 'User is not authenticated' } };

        const response = await fetchFromCMS<RProtopractice>({
            endpoint: Endpoint.PROTOPRACTICES,
            id: protopracticeId,
            queryOptions,
            jwt
        });

        if (response.error) return toFetchFailure(response.error);
        if (response.data === null) return { notFound: true };

        return { protopractice: mapProtopractice(response.data) };
    } catch (error) {
        return {
            error: { message: `Couldn't fetch protopractice ${protopracticeId}: ${error}` }
        };
    }
};
export const fetchProtopracticesOfUser = async (
    userId: number | string,
    options?: Partial<ProtopracticeQueryOptions>
): Promise<{
    protopractices: Protopractice[];
    error?: { message: string; code?: number; details?: string };
}> => {
    try {
        const queryOptions = withScope(
            { $or: [{ base: { owners: { id: userId } } }, { base: { members: { id: userId } } }] },
            addPopulateToQueryOptions(options ?? { populateVariant: ProtopracticePopulation.Basic })
        );

        const jwt = await getCurrentUserToken();
        if (!jwt) {
            return {
                protopractices: [],
                error: { message: 'User is not authenticated' }
            };
        }

        const response = await fetchFromCMS<RProtopractice[]>({
            endpoint: Endpoint.PROTOPRACTICES,
            queryOptions,
            jwt
        });

        if (response.error || response.data === null) {
            return {
                protopractices: [],
                error: {
                    message: 'Could not fetch protopractices for user ' + userId,
                    code: response.error?.status,
                    details: response.error?.details
                }
            };
        }

        return { protopractices: mapProtopractices(response.data) };
    } catch (error) {
        return { protopractices: [], error: error as Error };
    }
};

export const fetchProtopracticesOfSchool = async (
    schoolId: string,
    options?: Partial<ProtopracticeQueryOptions>
): Promise<{
    protopractices: Protopractice[];
    error?: { message: string; code?: number; details?: string };
}> => {
    try {
        const queryOptions = withScope(
            { base: { schools: { documentId: schoolId } } },
            addPopulateToQueryOptions(options ?? { populateVariant: ProtopracticePopulation.Basic })
        );

        const jwt = await getCurrentUserToken();
        if (!jwt) {
            return {
                protopractices: [],
                error: { message: 'User is not authenticated' }
            };
        }

        const response = await fetchFromCMS<RProtopractice[]>({
            endpoint: Endpoint.PROTOPRACTICES,
            queryOptions,
            jwt
        });

        if (response.error || response.data === null) {
            return {
                protopractices: [],
                error: {
                    message: 'Could not fetch protopractices for school ' + schoolId,
                    code: response.error?.status,
                    details: response.error?.details
                }
            };
        }

        return { protopractices: mapProtopractices(response.data) };
    } catch (error) {
        return { protopractices: [], error: error as Error };
    }
};

export const fetchProtopractices = async (
    options?: Partial<ProtopracticeQueryOptions>
): Promise<FetchProtopracticesInternalResponse> => {
    try {
        const jwt = await getCurrentUserToken();
        if (!jwt) return { protopractices: [], error: new Error('User is not authenticated') };

        const queryOptions = addPopulateToQueryOptions(options ?? {});

        const response = await fetchFromCMS<RProtopractice[]>({
            endpoint: Endpoint.PROTOPRACTICES,
            queryOptions,
            jwt
        });

        const mappedResponse = mapProtopracticeResponse(response);
        if (mappedResponse.error)
            logger.error({ err: mappedResponse.error }, 'Could not fetch protopractices');

        return mappedResponse;
    } catch (e) {
        return {
            protopractices: [],
            error: e as Error
        };
    }
};
