import { Endpoint } from '../../../constants';
import { getSessionOrApiToken } from '../../auth/authSession';
import { getLogger } from '../../logger/logger';
import { FetchPrivacyInternalResponse } from '../../types/MarkDownText';
import { RPrivacy } from '../../types/MarkDownText/remote/markdown-text';
import { StrapiQueryOptions } from '../../utils';
import { toFetchFailure } from '../helpers';
import { fetchFromCMS } from '../fetchFromCMS';

const fetchPrivacyLogger = getLogger('FetchPrivacy');

export const fetchPrivacy = async (
    queryOptions: Partial<StrapiQueryOptions>
): Promise<FetchPrivacyInternalResponse> => {
    try {
        const jwt = await getSessionOrApiToken();
        const { data, error } = await fetchFromCMS<RPrivacy>({
            endpoint: Endpoint.PRIVACY,
            queryOptions,
            jwt
        });

        if (error) return toFetchFailure(error);
        if (data === null) return { notFound: true };

        return { privacy: { text: data.text, locale: data.locale } };
    } catch (error) {
        fetchPrivacyLogger.error({ err: error }, 'Could not fetch privacy text');
        return { error: { message: `Couldn't fetch privacy text: ${error}` } };
    }
};
