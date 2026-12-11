import { Stack } from '@mui/material';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import React from 'react';
import { notFound } from 'next/navigation';
import { fetchImprint } from '../../../../api/imprint/fetchImprintText';
import { ImprintScreen } from '../../../../screens/imprint/ImprintScreen';

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'navigation_footer' });

    return { title: t('imprint') };
}

export default async function Imprint(req: { params: Promise<{ locale: string }> }) {
    const {
        imprint,
        error,
        notFound: imprintMissing
    } = await fetchImprint({ locale: (await req.params).locale });

    // The imprint is the whole page -- rendering nothing on failure hid legally required content.
    if (error) throw new Error(`Could not load imprint: ${error.message}`);
    if (imprintMissing || !imprint) notFound();

    return (
        <Stack maxWidth={'1128px'}>
            <ImprintScreen imprint={imprint} />
        </Stack>
    );
}
