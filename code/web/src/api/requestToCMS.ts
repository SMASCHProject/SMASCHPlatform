// Every CMS request carries either the API token or a user jwt. Neither may reach the browser, so
// this module must never be bundled for the client
import 'server-only';

import { getLogger } from '../logger/logger';
import { ApiResponse, isApiResponse } from '../types/General';

enum ContentTypes {
    JSON = 'application/json',
    FORMDATA = 'multipart/form-data'
}

type RequestOptions = {
    url: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    accessToken: string;
    body?: FormData | string;
    contentType?: ContentTypes;
    cache?: RequestCache;
};

const logger = getLogger('requestToCMS');

const requestToCMS = async <T, E = any>({
    url,
    method,
    body,
    accessToken,
    contentType = ContentTypes.JSON,
    cache = 'no-cache'
}: RequestOptions): Promise<ApiResponse<T, E>> => {
    const headers: Record<string, string> = {
        Authorization: `Bearer ${accessToken}`
    };

    if (contentType !== ContentTypes.FORMDATA && (method === 'POST' || method === 'PUT')) {
        headers['Content-Type'] = contentType;
    }

    // Never log the access token or the body -- the body carries credentials on login.
    logger.debug({ url, method }, 'Request to CMS');

    let response: Response;
    try {
        response = await fetch(url, {
            method,
            headers,
            cache,
            body
        });
    } catch (e) {
        // fetch only rejects when no response arrives at all (CMS unreachable, DNS, TLS).
        logger.error({ err: e, url, method }, 'Request to CMS failed without a response');

        return {
            data: null,
            error: {
                name: 'NetworkError',
                // 0 like a browser Response after a network error: never a 404, so it cannot
                // be read as "not found" further up.
                status: 0,
                message: `Request to ${url} failed without a response: ${e}`
            }
        };
    }

    if (!response.ok) {
        const details = await response
            .json()
            .then((body) => body?.error?.message)
            .catch(() => undefined);

        logger.error(
            `Request to ${response.url} failed with status code ${response.status}: ${response.statusText}`
        );

        return {
            data: null,
            error: {
                name: 'RequestFailedError',
                status: response.status,
                message: `Request to ${response.url} failed with status code ${response.status}: ${response.statusText}`,
                details
            }
        };
    } else {
        // Bodiless success: deletions in Strapi v5, but also users-permissions answering a GET
        // for an unknown user id with 204 instead of 404. Parsing the empty body would turn the
        // missing record into an error.
        if (response.status === 204) return { data: null };

        return response
            .json()
            .then((parsedBody) => {
                if (isApiResponse<T, E>(parsedBody)) {
                    return parsedBody;
                }
                return { data: parsedBody };
            })
            .catch((e) => {
                return {
                    data: null,
                    error: {
                        name: 'RequestFailedError',
                        status: response.status,
                        message: `Parsing response body from ${response.url} failed: ${e}`
                    }
                };
            });
    }
};

export { ContentTypes, requestToCMS };
