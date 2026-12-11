import { format } from 'date-fns';

/**
 * Format a date object to "dd.MM.yyyy". This method is the default that should be used
 * for dates
 *
 * @param date The date to format
 */
const formatDate = (date: Date) => {
    return format(date, 'dd.MM.yyyy');
};

/**
 * Format a date object to "HH:mm:ss:SS"
 *
 * @param date The date to format
 */
const formatTimeForCMS = (date: Date) => {
    return format(date, 'HH:mm:ss:SS');
};

/**
 * Format a date to "dd.MM.yyyy HH:mm"
 *
 * @param date The date to format
 */
const formatDateTimeString = (date: Date) => {
    return format(date, 'dd.MM.yyyy HH:mm');
};

/**
 * Create a date object form a time string with format "hh:mm".
 *
 * @param date The string to convert
 */
const makeDateFromTimeSring = (time: string) => {
    const date = new Date();
    date.setHours(Number(time.split(':')[0]));
    date.setMinutes(Number(time.split(':')[1]));
    return date;
};

export { formatDate, formatTimeForCMS, formatDateTimeString, makeDateFromTimeSring };
