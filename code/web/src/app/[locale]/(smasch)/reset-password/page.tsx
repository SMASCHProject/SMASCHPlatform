import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import React from 'react';
import { ResetPasswordScreen } from '../../../../screens/reset-password/ResetPasswordScreen';

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'register_login' });

    return { title: t('reset_pw') };
}

export default async function ResetPassword() {
    return <ResetPasswordScreen />;
}
