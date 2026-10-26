import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { fetchSchool } from '../../../../../../api/schools/fetchSchools';
import { fetchCurrentUser } from '../../../../../../api/users';
import { SchoolMembersScreen } from '../../../../../../screens/school-details/SchoolsMembersScreen';
import { SchoolPopulation } from '../../../../../../types/School';
import { hasEditRights } from '../../../../../../utils';
import LoggedOut from '../../../loggedOut';
import NotAuthorized from '../../../not-authorized';
import { notFound } from 'next/navigation';

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string; schoolId: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'general' });

    return { title: t('members') };
}

export default async function SchoolMembers(props: { params: Promise<{ schoolId: string }> }) {
    const params = await props.params;

    const { schoolId } = params;

    const { user, error: userError } = await fetchCurrentUser();

    if (userError) throw new Error(`Could not load current user: ${userError.message}`);
    if (!user) return <LoggedOut />;

    if (!schoolId) notFound();
    if (!hasEditRights(user)) return <NotAuthorized />;

    const {
        school,
        error,
        notFound: schoolMissing
    } = await fetchSchool(schoolId, {
        populateVariant: SchoolPopulation.Full
    });

    if (error) throw new Error(`Could not load school ${schoolId}: ${error.message}`);
    if (schoolMissing || !school) notFound();

    return <SchoolMembersScreen user={user} school={school} />;
}
