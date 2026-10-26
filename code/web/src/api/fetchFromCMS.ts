import { requestToCMS } from './requestToCMS';
import { generateStrapiQueryString, StrapiQueryOptions } from '../utils';
import { Endpoint, getStrapiEndpoint } from '../../constants';

const defaultQueryOptions: Partial<StrapiQueryOptions> = {
    pagination: {
        start: 0,
        limit: 1000
    }
};

/**
 * Configuration for the get request made to the CMS.
 */
type GetConfig = {
    /*
     The endpoint to make the request to
     */
    endpoint: Endpoint;
    /*
    If just a specific resource of an endpoint needs to be fetched pass here the id
     */
    id?: string;
    /*
     Optional query options to adjust the request with filters or pagination. A default config will be applied when 
     nothing is provided.
     */
    queryOptions?: Partial<StrapiQueryOptions>;
    /*
    The token to use in the request. Either the user token for logged in/user specific actions or our API token for general requests.
     */
    jwt: string;
    /*
    Optional cache behavior. Default is to 'no-cache' which means the browser looks for a matching request in its HTTP cache.
     */
    cache?: RequestCache;
};

/**
 * Base method to fetch data from Strapi Endpoint via GET request and the possibility to adjust the query options that
 * will be sent with the request. When no query definition is sent with this request, a default config will be added which
 * will disable pagination and populate all relation fields.
 */
const fetchFromCMS = async <T, E = any>(config: GetConfig) => {
    const { id, endpoint, jwt, cache } = config;

    const queryOptions = config.queryOptions
        ? { ...defaultQueryOptions, ...config.queryOptions }
        : defaultQueryOptions;
    const idPath = id ? `/${id}` : '';

    const requestUrl = `${getStrapiEndpoint(endpoint)}${idPath}${generateStrapiQueryString(queryOptions)}`;

    return requestToCMS<T, E>({ url: requestUrl, method: 'GET', accessToken: jwt, cache });
};

export { fetchFromCMS };
