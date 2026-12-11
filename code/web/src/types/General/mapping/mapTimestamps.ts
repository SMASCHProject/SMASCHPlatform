import { parseISO } from 'date-fns';
import { TimeStampAttributes } from '../domain/general';
import { RTimeStamps } from '../remote/general';

export const mapTimeStampAttributes = (rTimestamps: RTimeStamps): TimeStampAttributes => {
    const { createdAt, updatedAt, publishedAt } = rTimestamps;
    return {
        createdAt: parseISO(createdAt),
        updatedAt: parseISO(updatedAt),
        publishedAt: publishedAt ? parseISO(publishedAt) : null
    };
};
