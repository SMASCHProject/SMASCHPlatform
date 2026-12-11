import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import React from 'react';

/**
 * Carries only the page title. The page itself is a client component, and client components
 * cannot export metadata -- so it has to live in a layout.
 */
export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'general' });

    return { title: t('login') };
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
    return children;
}
