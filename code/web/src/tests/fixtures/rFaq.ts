import { RFaq } from '../../types/FAQ/remote/faq';
import { FaqCategory } from '../../types/FAQ/domain/faq';

/**
 * Remote FAQ fixture: a German platform FAQ entry.
 */
const rFaq = (overrides: Partial<RFaq> = {}): RFaq =>
    ({
        id: 1,
        documentId: 'faq-1',
        locale: 'de',
        title: 'Wie melde ich mich an?',
        description: 'Über die Startseite.',
        category: FaqCategory.Platform,
        ...overrides
    }) as unknown as RFaq;

export { rFaq };
