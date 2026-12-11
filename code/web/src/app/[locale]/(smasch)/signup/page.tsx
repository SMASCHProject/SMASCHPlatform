import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import React from 'react';
import { SignupScreen } from '../../../../screens/signup/SignupScreen';
import { fetchSignupSchools } from '../../../../api/schools/fetchSchools';

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'general' });

    return { title: t('register_now') };
}

export default async function Signup() {
    const { schools, error } = await fetchSignupSchools();

    // Without the schools list the signup form cannot be completed -- an empty dropdown with no
    // explanation made registration silently impossible.
    if (error) throw new Error(`Could not load schools for signup: ${error.message}`);

    return <SignupScreen schools={schools} />;
}
