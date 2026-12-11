import { RFaq } from '../remote/faq';
import { Faq, FaqCategory } from '../domain/faq';

export const mapFaq = (remoteFaq: RFaq): Faq => {
    return {
        id: remoteFaq.id,
        documentId: remoteFaq.documentId,
        locale: remoteFaq.locale,
        title: remoteFaq.title,
        description: remoteFaq.description,
        category: remoteFaq.category || FaqCategory.Platform, // Default to 'platform' if category is not provided
        localizations: mapFaqs(remoteFaq.localizations)
    };
};

export const mapFaqs = (faqs?: RFaq[] | null) => (faqs ? faqs.map(mapFaq) : []);
