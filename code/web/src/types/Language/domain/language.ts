import { Localized, StrapiDocument } from '../../General';

interface Language extends StrapiDocument, Localized<Language> {
    name: string;
}

export type FetchLanguagesInternalResponse = {
    languages: Language[];
    error?: Error;
};

export type { Language };
