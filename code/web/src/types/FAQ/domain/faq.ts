import { StrapiDocument } from '../../General';
import { Localized } from '../../General/domain/general';
import { RFaqCategory } from '../remote/faq';

export type FaqCategory = RFaqCategory;
export const FaqCategory = RFaqCategory;

export interface Faq extends StrapiDocument, Localized<Faq> {
    title: string;
    description: string;
    category: FaqCategory;
}

export type FetchFaqsInternalResponse = {
    faqs: Faq[];
    error?: Error;
};
