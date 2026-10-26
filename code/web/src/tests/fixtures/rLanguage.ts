import { RLanguage } from '../../types/Language/remote/language';

/**
 * Remote language fixture: German, without localizations.
 */
const rLanguage = (overrides: Partial<RLanguage> = {}): RLanguage =>
    ({
        id: 1,
        documentId: 'lang-1',
        name: 'Deutsch',
        locale: 'de',
        ...overrides
    }) as unknown as RLanguage;

export { rLanguage };
