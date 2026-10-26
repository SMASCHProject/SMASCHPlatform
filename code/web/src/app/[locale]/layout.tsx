import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import React from 'react';
import AuthProvider from '../../auth/AuthProvider';
import { locales } from '../../dictionaries';
import ThemeRegistry from '../../styles/ThemeRegistry';
import { primaryFont } from '../../styles/fonts';

/**
 * Every page gets a title of its own; this template appends the product name to it. Without a
 * title the browser shows the URL, bookmarks are unusable and screen readers announce nothing on
 * navigation (WCAG 2.4.2).
 *
 * `template` only applies to child segments, and Next requires a `default` alongside it -- that
 * default covers any route that does not define a title itself.
 */
export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'general' });

    return {
        title: {
            template: `%s – ${t('name')}`,
            default: t('name')
        }
    };
}

export default async function RootLayout({
    children,
    params
}: {
    children: React.ReactNode;
    // Next generates LayoutProps with a plain string locale; hasLocale narrows it to Locale.
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;

    // An unknown locale has to 404 here. Indexing dictionaries never throws, it just yields
    // undefined, so the previous try/catch could not catch anything.
    if (!hasLocale(locales, locale)) {
        notFound();
    }

    return (
        <AuthProvider>
            <ThemeRegistry>
                <html lang={locale} className={primaryFont.className}>
                    <body>
                        {/* locale and messages come from src/i18n.ts via getRequestConfig */}
                        <NextIntlClientProvider>{children}</NextIntlClientProvider>
                    </body>
                </html>
            </ThemeRegistry>
        </AuthProvider>
    );
}
