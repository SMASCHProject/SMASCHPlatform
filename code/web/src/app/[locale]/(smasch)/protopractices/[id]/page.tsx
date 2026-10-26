import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { fetchProtopractice } from '../../../../../api/protopractices/fetchProtopractices';
import { fetchTabs } from '../../../../../api/tabs/fetchTabs';
import { fetchCurrentUser } from '../../../../../api/users';
import { locales } from '../../../../../dictionaries';
import { ProtopracticeDetailsScreen } from '../../../../../screens/protopractice-details/ProtopracticeDetailScreen';
import { Protopractice, ProtopracticePopulation } from '../../../../../types/Protopractice';
import { getAllSubTabIds, sortTabsAndSubtabs } from '../../../../../utils';
import { userCanViewPP } from '../../../../../utils/protopractices';
import { getLogger } from '../../../../../logger/logger';
import LoggedOut from '../../loggedOut';
import NotAuthorized from '../../not-authorized';

const logger = getLogger('ProtopracticeDetailsPage');

export async function generateMetadata({
    params
}: {
    params: Promise<{ id: string; locale: string }>;
}): Promise<Metadata> {
    const { id, locale } = await params;
    const t = await getTranslations({ locale, namespace: 'navigation_footer' });

    // `userCanViewPP` never reads `user.school` at all -- the default populate is enough.
    const [{ user }, { protopractice }] = await Promise.all([
        fetchCurrentUser(),
        fetchProtopractice(id, { locale, populateVariant: ProtopracticePopulation.Full })
    ]);

    const canView = !!user && !!protopractice && userCanViewPP(user, protopractice);

    return { title: canView ? protopractice.title : t('protopractice') };
}

export default async function ProtopracticeDetails({
    params
}: {
    // Next generates locale as a plain string; narrow it before passing it on.
    params: Promise<{ id: string; locale: string }>;
}) {
    const { id, locale } = await params;

    if (!hasLocale(locales, locale)) {
        notFound();
    }

    const { user, error: userError } = await fetchCurrentUser();
    if (userError) throw new Error(`Could not load current user: ${userError.message}`);
    if (!user) return <LoggedOut />;
    const {
        protopractice: fetchedProtopractice,
        error,
        notFound: protopracticeMissing
    } = await fetchProtopractice(id, {
        locale,
        populateVariant: ProtopracticePopulation.Full
    });

    // See the school detail page: a protopractice that fails to load or map is not a missing one.
    if (error) throw new Error(`Could not load protopractice ${id}: ${error.message}`);
    if (protopracticeMissing || !fetchedProtopractice) notFound();

    // Collect all main tab documentIds
    const tabIds = fetchedProtopractice.tabs.map((tab) => tab.documentId) ?? [];

    const subTabIds = getAllSubTabIds(fetchedProtopractice.tabs, locale);

    const { tabs, error: tabsError } = await fetchTabs({
        locale,
        filters: { documentId: [...tabIds, ...subTabIds] }
    });

    // The tabs are the page's content -- without them the protopractice would render empty.
    if (tabsError)
        throw new Error(`Could not load tabs for protopractice ${id}: ${tabsError.message}`);

    const ppTabs = sortTabsAndSubtabs(fetchedProtopractice.tabs, tabs);

    if (ppTabs.length !== fetchedProtopractice.tabs.length)
        logger.error(
            { protopracticeId: id },
            'Some tabs of the protopractice could not be fetched or mapped'
        );

    const protopractice: Protopractice = {
        ...fetchedProtopractice,
        tabs: ppTabs
    };

    const canView = userCanViewPP(user, protopractice);

    if (!canView) return <NotAuthorized />;
    return <ProtopracticeDetailsScreen protopractice={protopractice} user={user} />;
}
