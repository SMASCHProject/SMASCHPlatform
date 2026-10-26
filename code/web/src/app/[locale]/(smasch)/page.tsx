import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import React from 'react';
import { DashboardScreen } from '../../../screens/dashboard/DashboardScreen';
import { fetchCurrentUser } from '../../../api/users/fetchUsers';
import { fetchProtopracticesOfUser } from '../../../api/protopractices/fetchProtopractices';
import { fetchSchool } from '../../../api/schools/fetchSchools';
import { getLogger } from '../../../logger/logger';
import LoggedOut from './loggedOut';

const logger = getLogger('DashboardPage');

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'navigation_footer' });

    return { title: t('dashboard') };
}

export default async function Dashboard() {
    const { user, error: userError } = await fetchCurrentUser();

    // A CMS outage is not a logout -- let error.tsx say so instead of showing the login screen.
    if (userError) throw new Error(`Could not load current user: ${userError.message}`);
    if (!user || !user.school) return <LoggedOut />;

    const { school, error, notFound } = await fetchSchool(user.school.documentId);

    // The school id comes from the CMS itself, so "not found" here is an inconsistency in the
    // data, not a wrong address -- both cases belong on the error screen.
    if (error) throw new Error(`Could not load school ${user.school.documentId}: ${error.message}`);
    if (notFound || !school)
        throw new Error(`School ${user.school.documentId} of user ${user.id} does not exist`);

    const { protopractices, error: ppError } = await fetchProtopracticesOfUser(user.id);
    if (ppError) logger.error({ err: ppError }, 'Dashboard: could not load protopractices');

    return <DashboardScreen user={user} school={school} protopractices={protopractices} />;
}
