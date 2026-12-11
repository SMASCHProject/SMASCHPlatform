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
    const t = await getTranslations({ locale, namespace: 'register_login' });

    return { title: t('register_confirm_title_1') };
}

export default function ConfirmLayout({ children }: { children: React.ReactNode }) {
    return children;
}
