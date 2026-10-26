import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import React from 'react';
import { PPPreviewOverviewScreen } from '../../../../screens/pp-preview-overview/PPPreviewOverviewScreen';
import { fetchProtopracticeTemplates } from '../../../../api/protopractice-templates/fetchProtopracticeTemplates';
import { fetchCurrentUser } from '../../../../api/users';
import LoggedOut from '../loggedOut';
import { isPupilAccount } from '../../../../utils';
import NotAuthorized from '../not-authorized';

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'navigation_footer' });

    return { title: t('previews') };
}

export default async function ProtopracticePreviews({
    params
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;

    const { user: loggedInUser, error: userError } = await fetchCurrentUser();
    if (userError) throw new Error(`Could not load current user: ${userError.message}`);
    if (!loggedInUser) return <LoggedOut />;
    if (isPupilAccount(loggedInUser)) return <NotAuthorized />;

    const { templates, error } = await fetchProtopracticeTemplates({ locale });

    // The templates are what this page shows -- rendering an empty overview on failure would
    // wrongly claim there are none.
    if (error) throw new Error(`Could not load protopractice templates: ${error.message}`);

    return <PPPreviewOverviewScreen templates={templates ?? []} user={loggedInUser} />;
}
