import createMiddleware from 'next-intl/middleware';
import { defaultLocale, locales } from '../dictionaries';

const withI18n = createMiddleware({
    locales,
    defaultLocale
});

export { withI18n };
