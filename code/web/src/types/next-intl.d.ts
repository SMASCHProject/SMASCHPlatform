import { Dictionary } from '../dictionaries/types';

// next-intl v4 derives the typed message keys from AppConfig.Messages (the v3 `IntlMessages`
// global is no longer read). Augmenting it here is what makes t('typo') a typecheck error rather
// than a runtime key leak. Only Messages is set on purpose: adding Locale would narrow next-intl's
// own Locale from string to the union and reject the string locale that generateMetadata reads
// from params -- the app keeps its own Locale type in src/dictionaries/types.ts for that.
declare module 'next-intl' {
    interface AppConfig {
        Messages: Dictionary;
    }
}
