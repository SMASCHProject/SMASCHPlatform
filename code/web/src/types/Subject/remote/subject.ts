import { Localized, StrapiDocument, RTimeStamps } from '../../General';

type RCategory =
    'languages' | 'natural_sciences' | 'society_politics' | 'art' | 'sports_health' | 'combined';

interface RSubject extends StrapiDocument, RTimeStamps, Localized<RSubject> {
    name: string;
    category: RCategory;
}

export type { RSubject };
