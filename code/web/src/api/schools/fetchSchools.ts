'use server';

import { Endpoint } from '../../../constants';
import { requireApiToken } from '../../auth/apiToken';
import { getCurrentUserToken } from '../../auth/authSession';
import { getLogger } from '../../logger/logger';
import { ApiResponse } from '../../types/General';
import {
    FetchSchoolInternalResponse,
    FetchSchoolsInternalResponse,
    FetchSignupSchoolsInternalResponse,
    RSchool,
    SignupSchool,
    SchoolPopulation,
    SchoolQueryOptions,
    mapSchool,
    mapSchools
} from '../../types/School';
import { StrapiQueryOptions } from '../../utils';
import { fetchFromCMS } from '../fetchFromCMS';
import { toFetchFailure } from '../helpers';

const logger = getLogger('fetchSchools');

const basicSchoolPopulate = [
    'spokenLanguages',
    'spokenLanguages.localizations',
    'galleryImages',
    'tandemSchools',
    'interests',
    'vision',
    'motivation'
];
const fullSchoolPopulate = [
    'spokenLanguages',
    'spokenLanguages.localizations',
    'galleryImages',
    'tandemSchools',
    'interests',
    'vision',
    'motivation',
    'members',
    'members.profilePicture',
    'interestsMedia',
    'visionMedia',
    'motivationMedia'
];

const addPopulateToQueryOptions = ({
    populateVariant,
    ...options
}: SchoolQueryOptions): StrapiQueryOptions => {
    // A copy: pushing onto the caller's array would grow it with every call.
    const populate = Array.isArray(options.populate) ? [...options.populate] : [];

    switch (populateVariant) {
        case SchoolPopulation.Full:
            populate.push(...fullSchoolPopulate);
            break;
        case SchoolPopulation.Basic:
        default:
            populate.push(...basicSchoolPopulate);
            break;
    }

    return { ...options, populate };
};

const mapSchoolResponse = (
    response: ApiResponse<RSchool[] | null>
): FetchSchoolsInternalResponse => {
    const schoolResult = response.data;
    if (!schoolResult) {
        return {
            schools: [],
            error: response.error
        };
    }

    return {
        schools: mapSchools(schoolResult)
    };
};

export const fetchSchool = async (
    schoolId: string,
    options?: Partial<SchoolQueryOptions>
): Promise<FetchSchoolInternalResponse> => {
    try {
        const queryOptions = addPopulateToQueryOptions(
            options ?? { populateVariant: SchoolPopulation.Basic }
        );

        const jwt = await getCurrentUserToken();
        if (!jwt) throw new Error('No API token');

        const response = await fetchFromCMS<RSchool>({
            endpoint: Endpoint.SCHOOLS,
            id: schoolId,
            queryOptions,

            jwt
        });

        if (response.error) return toFetchFailure(response.error);
        if (response.data === null) return { notFound: true };

        return { school: mapSchool(response.data) };
    } catch (e) {
        return { error: { message: `Couldn't fetch school ${schoolId}: ${e}` } };
    }
};

export const fetchSchools = async (
    options?: Partial<SchoolQueryOptions>
): Promise<FetchSchoolsInternalResponse> => {
    try {
        // Session only. This is a server action with caller-chosen options; falling back to the
        // API token here let a logged-out visitor read every school with its members through the
        // token. The signup page has its own fixed query below.
        const jwt = await getCurrentUserToken();

        if (!jwt) throw new Error('Not authenticated');

        const queryOptions = addPopulateToQueryOptions(
            options ?? { populateVariant: SchoolPopulation.Basic }
        );
        const response = await fetchFromCMS<RSchool[]>({
            endpoint: Endpoint.SCHOOLS,
            queryOptions,
            jwt
        });

        const mappedResponse = mapSchoolResponse(response);
        if (mappedResponse.error)
            logger.error({ err: mappedResponse.error }, 'Could not fetch schools');

        return mappedResponse;
    } catch (e) {
        return {
            schools: [],
            error: e as Error
        };
    }
};

/**
 * The schools for the signup dropdown, without a session. The only read that uses the API token,
 * and deliberately without parameters: the CMS answers a token with `documentId` and `name` only
 * (`SIGNUP_FIELDS` in its school controller), whatever is asked for.
 */
export const fetchSignupSchools = async (): Promise<FetchSignupSchoolsInternalResponse> => {
    try {
        const response = await fetchFromCMS<SignupSchool[]>({
            endpoint: Endpoint.SCHOOLS,
            jwt: requireApiToken()
        });

        if (!response.data) {
            logger.error({ err: response.error }, 'Could not fetch schools for signup');
            return { schools: [], error: response.error };
        }
        return { schools: response.data };
    } catch (e) {
        return { schools: [], error: e as Error };
    }
};
