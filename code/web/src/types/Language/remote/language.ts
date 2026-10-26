import { Localized, StrapiDocument, RTimeStamps } from '../../General';

interface RLanguage extends StrapiDocument, RTimeStamps, Localized<RLanguage> {
    name: string;
}

export type { RLanguage };
