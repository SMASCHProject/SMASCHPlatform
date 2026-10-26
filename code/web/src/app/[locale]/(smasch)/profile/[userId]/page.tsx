import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { fetchProtopracticesOfUser } from '../../../../../api/protopractices/fetchProtopractices';
import { fetchSchool } from '../../../../../api/schools/fetchSchools';
import { fetchCurrentUser, fetchUser } from '../../../../../api/users';
import { ProfileScreen } from '../../../../../screens/profile/ProfileScreen';
import { AccountType } from '../../../../../types';
import { SchoolPopulation } from '../../../../../types/School';
import { getLogger } from '../../../../../logger/logger';
import LoggedOut from '../../loggedOut';
import NotAuthorized from '../../not-authorized';
import { notFound } from 'next/navigation';

const logger = getLogger('ProfilePage');

/**
 * Deliberately generic rather than the person's name: the title ends up in the browser tab and in
 * the history, and profiles here have explicit visibility levels. The page also only fetches the
 * displayed user for other people's profiles, so a name would mean an extra request for one's own.
 */
export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string; userId: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'general' });

    return { title: t('member') };
}

export default async function ProfilePage(props: { params: Promise<{ userId: string }> }) {
    const params = await props.params;

    const { userId } = params;

    const { user: loggedInUser, error: userError } = await fetchCurrentUser();

    if (userError) throw new Error(`Could not load current user: ${userError.message}`);
    if (!loggedInUser) return <LoggedOut />;
    if (!userId) notFound();

    // Pupils may not view profiles at all, so the profile's existence stays hidden from them.
    if (loggedInUser.type === AccountType.Pupils) return <NotAuthorized />;

    // userId from params is a string
    const isOwnProfile = loggedInUser.id === Number(userId);

    // Everything but "own profile" is now the CMS's call: `fetchUser` 404s when the caller is a
    // pupil group, the target is a pupil group, or the target's `profileVisibility` does not
    // reach the caller -- there is no separate `canViewUserProfile` check to run here anymore.
    const {
        user: fetchedUser,
        error: fetchUserError,
        notFound: userMissing
    } = isOwnProfile
        ? { user: loggedInUser, error: undefined, notFound: undefined }
        : await fetchUser(userId);

    if (fetchUserError) throw new Error(`Could not load user ${userId}: ${fetchUserError.message}`);
    if (userMissing || !fetchedUser) notFound();

    if (fetchedUser.type === AccountType.Pupils || !fetchedUser.school)
        return <NotAuthorized />;

    // The school is an extra on this page -- its failure must not take the profile down.
    const { school, error: schoolError } = await fetchSchool(fetchedUser.school.documentId, {
        populateVariant: SchoolPopulation.Full
    });
    if (schoolError)
        logger.error(
            { err: schoolError, schoolId: fetchedUser.school.documentId },
            'Profile: could not load school'
        );

    const { protopractices, error: ppError } = await fetchProtopracticesOfUser(fetchedUser.id);
    if (ppError) logger.error({ err: ppError }, 'Profile: could not load protopractices');

    return (
        <ProfileScreen
            user={fetchedUser}
            protopractices={protopractices}
            isOwnProfile={isOwnProfile}
            school={school}
        />
    );
}
