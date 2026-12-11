import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { fetchSchool, fetchSchools } from '../../../../api/schools/fetchSchools';
import { SchoolsOverviewScreen } from '../../../../screens/schools-overview/SchoolsOverviewScreen';
import LoggedOut from '../loggedOut';
import { fetchCurrentUser } from '../../../../api/users/fetchUsers';
import { School } from '../../../../types/School';
import { PrivacyLevel } from '../../../../types';
import { isAdmin } from '../../../../utils';

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'navigation_footer' });

    return { title: t('schools') };
}

export default async function SchoolsPage(req: { params: Promise<{ locale: string }> }) {
    // Only `user.school.documentId` is read below (to fetch the school itself) -- the default
    // populate already carries `school`, nothing deeper is needed here.
    const { user, error: userError } = await fetchCurrentUser();

    if (userError) throw new Error(`Could not load current user: ${userError.message}`);
    if (!user || !user.school) return <LoggedOut />;
    const userIsAdmin = isAdmin(user);

    const { school, error, notFound } = await fetchSchool(user.school.documentId);

    // The own school's id comes from the CMS itself -- a miss is a data inconsistency, not a 404.
    if (error) throw new Error(`Could not load school ${user.school.documentId}: ${error.message}`);
    if (notFound || !school)
        throw new Error(`School ${user.school.documentId} of user ${user.id} does not exist`);

    const tandemSchoolIds = school.tandemSchools.map(({ documentId }) => documentId);
    const { schools: allSchools, error: schoolsError } = await fetchSchools();

    // Without the list the overview would be an empty page claiming there are no schools.
    if (schoolsError) throw new Error(`Could not load schools: ${schoolsError.message}`);

    const sortedSchools = allSchools.reduce(
        (sortedSchools, school) => {
            const { documentId, profileVisibility } = school;
            if (user.school?.documentId === documentId)
                return { ...sortedSchools, mySchool: school };
            else if (tandemSchoolIds.includes(documentId)) {
                if (
                    userIsAdmin ||
                    profileVisibility === PrivacyLevel.SchoolAndTandem ||
                    profileVisibility === PrivacyLevel.Everybody
                )
                    sortedSchools.tandemSchools.push(school);
                return sortedSchools;
            } else {
                // Add public schools to the overview page
                if (userIsAdmin || profileVisibility === PrivacyLevel.Everybody)
                    sortedSchools.otherSchools.push(school);
                return sortedSchools;
            }
        },
        {
            mySchool: undefined as School | undefined,
            tandemSchools: [] as School[],
            otherSchools: [] as School[]
        }
    );

    const { mySchool, tandemSchools, otherSchools } = sortedSchools;

    // The own school was already fetched above, so its absence from the list is a data error.
    if (!mySchool)
        throw new Error(`School ${user.school.documentId} is missing from the schools list`);

    return (
        <SchoolsOverviewScreen
            school={mySchool}
            tandemSchools={tandemSchools}
            publicSchools={otherSchools}
        />
    );
}
