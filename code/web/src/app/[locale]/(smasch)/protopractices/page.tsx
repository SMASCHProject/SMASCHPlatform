import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ProtopracticesOverviewScreen } from '../../../../screens/protopractices-overview/ProtopracticesOverviewScreen';
import {
    fetchProtopractices,
    fetchProtopracticesOfUser
} from '../../../../api/protopractices/fetchProtopractices';
import { fetchProtopracticeTemplates } from '../../../../api/protopractice-templates/fetchProtopracticeTemplates';
import { isAdmin } from '../../../../utils';
import { fetchCurrentUser } from '../../../../api/users';
import { getLogger } from '../../../../logger/logger';
import LoggedOut from '../loggedOut';

const logger = getLogger('ProtopracticesOverviewPage');

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'navigation_footer' });

    return { title: t('protopractice') };
}

export default async function ProtopracticesOverview({
    params
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;

    const { user: loggedInUser, error: userError } = await fetchCurrentUser();
    if (userError) throw new Error(`Could not load current user: ${userError.message}`);
    if (!loggedInUser) return <LoggedOut />;

    const { protopractices: ownProtopractices, error } = await fetchProtopracticesOfUser(
        loggedInUser.id
    );

    // The own protopractices are what this page is about -- an empty list on failure would
    // wrongly claim the user has none.
    if (error) throw new Error(`Could not load protopractices: ${error.message}`);

    // The admin-only list of all others is an extra; its failure must not take the page down.
    const { protopractices: allProtopractices, error: allError } = isAdmin(loggedInUser)
        ? await fetchProtopractices()
        : { protopractices: [], error: undefined };
    if (allError)
        logger.error({ err: allError }, 'Protopractices overview: could not load the full list');

    const otherProtopractices = allProtopractices.filter(
        ({ documentId }) => !ownProtopractices.find((pp) => pp.documentId === documentId)
    );

    // Templates feed the create-modal select; their failure must not take the page down.
    const { templates, error: templatesError } = await fetchProtopracticeTemplates({ locale });
    if (templatesError)
        logger.error(
            { err: templatesError },
            'Protopractices overview: could not load templates for the create modal'
        );

    return (
        <ProtopracticesOverviewScreen
            protopractices={ownProtopractices}
            otherProtopractices={otherProtopractices}
            templates={templates ?? []}
            user={loggedInUser}
        />
    );
}
