'use server';
import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import { Locale } from '../../dictionaries';
import { getLogger } from '../../logger/logger';
import { FetchLanguagesInternalResponse, RLanguage, mapLanguages } from '../../types/Language';
import { fetchFromCMS } from '../fetchFromCMS';

const logger = getLogger('fetchLanguages');

export const fetchLanguages = async (locale?: Locale): Promise<FetchLanguagesInternalResponse> => {
    try {
        const jwt = (await getCurrentUserToken()) ?? '';
        const { data: languages, error } = await fetchFromCMS<RLanguage[]>({
            endpoint: Endpoint.LANGUAGES,
            queryOptions: locale ? { locale } : { populate: ['localizations'] },
            jwt
        });

        return { languages: mapLanguages(languages ?? []), error };
    } catch (error) {
        logger.error({ err: error }, 'Could not fetch languages');
        return {
            languages: [],
            error: error as Error
        };
    }
};
