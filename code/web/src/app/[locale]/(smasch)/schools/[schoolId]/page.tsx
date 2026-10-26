import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { fetchProtopracticesOfSchool } from '../../../../../api/protopractices/fetchProtopractices';
import { fetchSchool } from '../../../../../api/schools/fetchSchools';
import { fetchCurrentUser } from '../../../../../api/users';
import { SchoolDetailsScreen } from '../../../../../screens/school-details/SchoolDetailScreen';
import { SchoolPopulation } from '../../../../../types/School';
import { userCanViewSchool } from '../../../../../utils/school';
import { getLogger } from '../../../../../logger/logger';
import LoggedOut from '../../loggedOut';
import NotAuthorized from '../../not-authorized';
import { notFound } from 'next/navigation';

const logger = getLogger('SchoolDetailsPage');

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string; schoolId: string }>;
}): Promise<Metadata> {
    const { locale, schoolId } = await params;
    const t = await getTranslations({ locale, namespace: 'general' });

    // `userCanViewSchool` only reads `user.school.documentId` -- the default populate covers it.
    const [{ user }, { school }] = await Promise.all([
        fetchCurrentUser(),
        fetchSchool(schoolId, { populateVariant: SchoolPopulation.Full })
    ]);

    const canView = !!user && !!school && userCanViewSchool(user, school);

    return { title: canView ? school.name : t('school') };
}

export default async function SchoolDetails(props: { params: Promise<{ schoolId: string }> }) {
    const params = await props.params;

    const { schoolId } = params;

    if (!schoolId) notFound();

    const { user, error: userError } = await fetchCurrentUser();
    if (userError) throw new Error(`Could not load current user: ${userError.message}`);
    if (!user) return <LoggedOut />;

    const {
        school,
        error,
        notFound: schoolMissing
    } = await fetchSchool(schoolId, {
        populateVariant: SchoolPopulation.Full
    });

    // A school that cannot be loaded or mapped is not a missing school -- let the error boundary
    // in error.tsx say so instead of claiming it does not exist.
    if (error) throw new Error(`Could not load school ${schoolId}: ${error.message}`);
    if (schoolMissing || !school) notFound();

    const canView = userCanViewSchool(user, school);
    if (!canView) return <NotAuthorized />;

    const { protopractices, error: ppError } = await fetchProtopracticesOfSchool(
        school.documentId
    );
    if (ppError)
        logger.error({ err: ppError }, 'School details: could not load protopractices');

    return <SchoolDetailsScreen school={school} user={user} protopractices={protopractices} />;
}
