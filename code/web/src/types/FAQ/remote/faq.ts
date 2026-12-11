import { Localized, StrapiDocument } from '../../General';

export enum RFaqCategory {
    Platform = 'platform',
    Analog = 'analog',
    School = 'school',
    Privacy = 'privacy'
}
export interface RFaq extends StrapiDocument, Localized<RFaq> {
    title: string;
    description: string;
    category: RFaqCategory;
}
