import type { Locale } from '../../../dictionaries';

export interface TimeStampAttributes {
    createdAt: Date;
    updatedAt: Date;
    publishedAt: Date | null;
}

export interface Localized<T> {
    locale: Locale;
    localizations?: T[];
}

export type FormInput<T> = {
    value?: T;
    hasError?: boolean;
    isMandatory?: boolean;
};
export interface Form {
    [name: string]: FormInput<unknown>;
}

export type DeleteResult = { success: boolean; error?: string };

/*
Shared result shape for single-object fetch functions. `notFound` and `error` are separate
answers: the CMS not having the record is not the same as the request or the mapping failing.
Callers that only look at the payload cannot tell them apart, and an incomplete record then
reads as "not found".
*/
export type FetchError = {
    message: string;
    status?: number;
    details?: string;
};

export type FetchFailure = {
    error?: FetchError;
    notFound?: boolean;
};
