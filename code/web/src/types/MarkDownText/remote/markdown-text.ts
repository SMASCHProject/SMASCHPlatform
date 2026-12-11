import { Localized, RTimeStamps, StrapiDocument } from '../../General';

export type RMarkdownText = string;
export type RPrivacy = StrapiDocument & Localized<RPrivacy> & RTimeStamps & { text: RMarkdownText };
export type RImprint = StrapiDocument & Localized<RImprint> & RTimeStamps & { text: RMarkdownText };
