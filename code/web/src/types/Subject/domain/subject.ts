import { Localized, StrapiDocument } from '../../General';

export enum SubjectCategory {
    Languages = 'languages',
    NaturalSciences = 'natural_sciences',
    SocietyAndPolitics = 'society_politics',
    Art = 'art',
    SportsAndHealth = 'sports_health',
    Combined = 'combined'
}

interface Subject extends StrapiDocument, Localized<Subject> {
    name: string;
    category: SubjectCategory;
}

interface FetchSubjectsInternalResponse {
    subjects: Subject[];
    error?: Error;
}

export type { Subject, FetchSubjectsInternalResponse };
