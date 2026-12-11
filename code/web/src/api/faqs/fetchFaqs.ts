import { RFaq, FetchFaqsInternalResponse, mapFaqs } from '../../types/FAQ';
import { fetchFromCMS } from '../fetchFromCMS';
import { Endpoint } from '../../../constants';
import { getLogger } from '../../logger/logger';
import { StrapiQueryOptions } from '../../utils';
import { getCurrentUserToken } from '../../auth/authSession';

const fetchFaqsLogger = getLogger('FetchFaqs');

export const fetchFaqs = async (
    queryOptions?: Partial<StrapiQueryOptions>
): Promise<FetchFaqsInternalResponse> => {
    try {
        const jwt = (await getCurrentUserToken()) ?? '';

        const { data: faqs, error } = await fetchFromCMS<RFaq[]>({
            endpoint: Endpoint.FAQS,
            queryOptions,
            jwt
        });

        return { faqs: mapFaqs(faqs), error };
    } catch (error) {
        fetchFaqsLogger.error({ err: error }, 'Could not fetch FAQs');
        return {
            faqs: [],
            error: error as Error
        };
    }
};
