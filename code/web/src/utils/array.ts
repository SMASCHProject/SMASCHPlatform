import { parseISO } from 'date-fns';
import isBefore from 'date-fns/isBefore';

declare global {
    interface Array<T> {
        /**
         * Helper function that can be used to filter and map in one iteration instead of chaining the calls,
         * which would increase the amount of times the array has to be iterated through.
         *
         * The filter works by returning null whenever an element should be filtered out and otherwise return the type you
         * want to map to.
         */
        filteredMap<R>(map: (item: T) => R | null): R[];
    }
}

type ID = string | number;
type AnyObjectWithId = {
    id: ID;
    [key: string]: any;
};

const notEmpty = <T>(value: T | null | undefined): value is T => {
    return value !== null && value !== undefined;
};

const getNonIntersection = <T extends AnyObjectWithId>(arr1: T[], arr2: T[]): T[] => {
    return arr1.filter((item1) => !arr2.some((item2) => item1.id === item2.id));
};

const removeEmptyValues = <T>(array: (T | undefined | null)[]) => array.filter(notEmpty);

const toDate = (d: string | Date): Date => (d instanceof Date ? d : parseISO(d));

const sortByCreatedAt = <T extends { createdAt: string | Date }>(array: T[]): T[] =>
    array.sort((a, b) => {
        const aDate = toDate(a.createdAt);
        const bDate = toDate(b.createdAt);
        return isBefore(aDate, bDate) ? 1 : -1;
    });

Array.prototype.filteredMap = function <T, R>(map: (value: T) => R | null): R[] {
    return this.reduce<R[]>((accumulator, currentValue) => {
        const mappedValue = map(currentValue);
        if (mappedValue != null) {
            accumulator.push(mappedValue);
        }
        return accumulator;
    }, []);
};

export { removeEmptyValues, getNonIntersection, sortByCreatedAt };
