import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import React from 'react';
import { PrivacyScreen } from '../../../../screens/privacy/PrivacyScreen';
import { notFound } from 'next/navigation';
import { fetchPrivacy } from '../../../../api/privacy/fetchPrivacyText';
import { Stack } from '@mui/material';

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'navigation_footer' });

    return { title: t('privacy') };
}

export default async function Privacy(req: { params: Promise<{ locale: string }> }) {
    const {
        privacy,
        error,
        notFound: privacyMissing
    } = await fetchPrivacy({ locale: (await req.params).locale });

    // The privacy text is the whole page -- rendering nothing on failure hid legally required
    // content.
    if (error) throw new Error(`Could not load privacy text: ${error.message}`);
    if (privacyMissing || !privacy) notFound();

    return (
        <Stack maxWidth={'1128px'}>
            <PrivacyScreen privacy={privacy} />
        </Stack>
    );
}
