'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { locales } from '../dictionaries';

/**
 * A hook to get the current path without the locale
 */
export function usePath(): string {
    const fullPath = usePathname();
    const localePrefix = locales.find(
        (locale) => fullPath === `/${locale}` || fullPath.startsWith(`/${locale}/`)
    );

    if (localePrefix) {
        // remove locale from path
        return fullPath === `/${localePrefix}` ? '/' : fullPath.substring(localePrefix.length + 1);
    }
    return fullPath;
}

/**
 * A hook to get the current path with domain, search params and section id
 */
export function useSectionLink(sectionId: string): string {
    const fullPath = usePathname();
    const searchParams = useSearchParams();
    const origin =
        typeof window !== 'undefined' && window.location.origin ? window.location.origin : '';

    return (
        origin +
        fullPath +
        (searchParams.toString() ? `?${searchParams.toString()}` : '') +
        `#${sectionId}`
    );
}
