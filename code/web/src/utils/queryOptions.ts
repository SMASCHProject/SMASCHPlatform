import { fixURI } from './fixURI';
import QueryString from 'qs';

type SingleFilterObject = {
    [key: string]: string | number | boolean;
};

type MultipleFilterObject = {
    [key: string]: string[] | number[] | boolean[];
};

type SearchFilterObject = {
    $or:
        | { [key: number]: { [title: string]: { [filter: string]: [value: string] } } }
        | {
              [key: number]: {
                  [title: string]: { [relation: string]: { [filter: string]: [value: string] } };
              };
          }[];
};

export type StrapiQueryOptions = {
    filters?:
        SingleFilterObject | MultipleFilterObject | SearchFilterObject | { [key: string]: any };
    sort?: string[];
    pagination?: {
        start: number;
        // A limit of -1 will disable pagination completely
        limit: number;
    };
    locale?: string;
    populate?: string[] | object;
};

export type CustomQueryOptions<T> = Omit<StrapiQueryOptions, 'populate'> & {
    populate?: Partial<T>;
};

export const generateStrapiQueryString = (options: StrapiQueryOptions = {}): string => {
    let queryString = '';
    if (Object.keys(options).length !== 0) {
        queryString = `?${fixURI(
            QueryString.stringify(options, { arrayFormat: 'indices', allowDots: false })
        )}`;
    }
    return queryString;
};
