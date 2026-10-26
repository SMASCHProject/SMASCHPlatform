import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Locale, defaultLocale, locales } from '../dictionaries';

/**
 * A hook to get and set the current locale
 */
export function useLocale(): { locale: Locale; updateLocale: (newLocale: Locale) => void } {
    const router = useRouter();
    const fullPath = usePathname();
    const searchParams = useSearchParams();

    const searchParamsString = searchParams.toString();
    const pathSegments = fullPath.split('/');

    const localePrefix = locales.find((locale) => locale === pathSegments[1]);

    const updateLocale = (newLocale: Locale) => {
        if (!locales.includes(newLocale)) return;

        // change just the locale and maintain all other route information
        pathSegments.splice(1, localePrefix ? 1 : 0, newLocale);

        const newPath = pathSegments
            .join('/')
            .concat(searchParamsString ? `?${searchParamsString}` : '');

        router.replace(newPath);
    };

    return { locale: localePrefix ?? defaultLocale, updateLocale };
}
