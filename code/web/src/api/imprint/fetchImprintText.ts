import { Endpoint } from '../../../constants';
import { getSessionOrApiToken } from '../../auth/authSession';
import { getLogger } from '../../logger/logger';
import { FetchImprintInternalResponse } from '../../types/MarkDownText';
import { RImprint } from '../../types/MarkDownText/remote/markdown-text';
import { StrapiQueryOptions } from '../../utils';
import { toFetchFailure } from '../helpers';
import { fetchFromCMS } from '../fetchFromCMS';

const fetchImprintLogger = getLogger('FetchImprint');

export const fetchImprint = async (
    queryOptions?: Partial<StrapiQueryOptions>
): Promise<FetchImprintInternalResponse> => {
    try {
        const jwt = await getSessionOrApiToken();
        const { data, error } = await fetchFromCMS<RImprint>({
            endpoint: Endpoint.IMPRINT,
            queryOptions,
            jwt
        });

        if (error) return toFetchFailure(error);
        if (data === null) return { notFound: true };

        return { imprint: { text: data.text, locale: data.locale } };
    } catch (error) {
        fetchImprintLogger.error({ err: error }, 'Could not fetch imprint text');
        return { error: { message: `Couldn't fetch imprint: ${error}` } };
    }
};
