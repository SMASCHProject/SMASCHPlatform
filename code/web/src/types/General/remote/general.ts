type RPagination = {
    page: number;
    pageSize: number;
    pageCount: number;
    total: number;
};

type RMeta = {
    pagination: RPagination;
};

interface RTimeStamps {
    createdAt: string;
    updatedAt: string;
    publishedAt: string | null;
}

interface StrapiDocument {
    id: number;
    documentId: string;
}

interface StrapiComponent {
    id: number;
}

type StrapiRelation = { connect?: [string]; disconnect?: [string]; set?: [string] | [] };
type StrapiUserRelation = { connect?: [number]; disconnect?: [number]; set?: [number] | [] };

type StrapiRelations = { connect?: string[]; disconnect?: string[]; set?: string[] };

type StrapiError<T> = {
    status: number;
    name: string;
    message: string;
    details?: T;
};

/**
 * Default Strapi response wrapper, that will be returned by each call to the CMS.
 *
 * You can specify the data format that would be returned in a success case with T and also an ErrorDetails
 * type, that could be part of a custom strapi error.
 */
type ApiResponse<T, ErrorDetails = any> = {
    data: T | null;
    meta?: RMeta;
    error?: StrapiError<ErrorDetails>;
};

/**
 * Method to check if an arbitrary object is of type StrapiApiResponse. If this method returns true, the typescript
 * compiler treats the object as a StrapiApiResponse.
 *
 * @param object The object to check.
 */
const isApiResponse = <T, E>(object: any): object is ApiResponse<T, E> => {
    return 'data' in object;
};

export type {
    RTimeStamps,
    RMeta,
    RPagination,
    StrapiRelations,
    StrapiRelation,
    StrapiUserRelation,
    ApiResponse,
    StrapiDocument,
    StrapiComponent,
    StrapiError
};
export { isApiResponse };
