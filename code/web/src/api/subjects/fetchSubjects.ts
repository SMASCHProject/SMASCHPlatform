'use server';

import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import { Locale } from '../../dictionaries';
import { getLogger } from '../../logger/logger';
import { FetchSubjectsInternalResponse, RSubject, mapSubjects } from '../../types/Subject';
import { fetchFromCMS } from '../fetchFromCMS';

const fetchSubjectsLogger = getLogger('FetchSubjects');

export const fetchSubjects = async (locale?: Locale): Promise<FetchSubjectsInternalResponse> => {
    try {
        const jwt = (await getCurrentUserToken()) ?? '';

        const { data: subjects, error } = await fetchFromCMS<RSubject[]>({
            endpoint: Endpoint.SUBJECTS,
            queryOptions: locale ? { locale } : { populate: ['localizations'] },
            jwt
        });
        return { subjects: subjects ? mapSubjects(subjects) : [], error };
    } catch (error) {
        fetchSubjectsLogger.error({ err: error }, 'Could not fetch subjects');
        return {
            subjects: [],
            error: error as Error
        };
    }
};
