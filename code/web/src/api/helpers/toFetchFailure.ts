import { FetchFailure, StrapiError } from '../../types/General';

/*
Only a 404 means the record does not exist. Every other failure (5xx, proxy error, timeout)
must stay an error -- collapsing it into notFound made unreachable records render as
"not found" pages.
*/
export const toFetchFailure = (error: StrapiError<unknown>): FetchFailure => {
    if (error.status === 404) return { notFound: true };

    return {
        error: {
            message: error.message,
            status: error.status,
            details: typeof error.details === 'string' ? error.details : undefined
        }
    };
};
