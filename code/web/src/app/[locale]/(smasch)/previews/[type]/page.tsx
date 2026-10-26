import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { fetchProtopracticeTemplate } from '../../../../../api/protopractice-templates/fetchProtopracticeTemplates';
import { fetchTabs } from '../../../../../api/tabs/fetchTabs';
import { fetchCurrentUser } from '../../../../../api/users';
import { locales } from '../../../../../dictionaries';
import { PPPreviewDetailsScreen } from '../../../../../screens/protopractice-details/PPPreviewDetailScreen';
import { ProtopracticeTemplate } from '../../../../../types/ProtopracticeTemplate';
import { getAllSubTabIds, sortTabsAndSubtabs } from '../../../../../utils';
import LoggedOut from '../../loggedOut';

/**
 * The URL segment is the template identifier. The title is the template's name; an unknown
 * identifier (no matching template) falls back to the generic title.
 */
export async function generateMetadata({
    params
}: {
    params: Promise<{ type: string; locale: string }>;
}): Promise<Metadata> {
    const { type, locale } = await params;
    const t = await getTranslations({ locale, namespace: 'pp' });

    const { template } = await fetchProtopracticeTemplate(type, { locale });

    return { title: template?.name ?? t('preview') };
}

export default async function ProtopracticePreview({
    params
}: {
    // Next generates these as plain strings; narrow locale before passing it on.
    params: Promise<{ type: string; locale: string }>;
}) {
    const { type, locale } = await params;

    if (!hasLocale(locales, locale)) {
        notFound();
    }

    // Only `!user` is checked below -- no field of `user.school` is read on this page, so the
    // default populate (no `school.*` extras) is enough.
    const { user, error: userError } = await fetchCurrentUser();

    if (userError) throw new Error(`Could not load current user: ${userError.message}`);
    if (!user) return <LoggedOut />;

    const {
        template: fetchedTemplate,
        error,
        notFound: templateMissing
    } = await fetchProtopracticeTemplate(type, {
        locale
    });

    if (error) throw new Error(`Could not load protopractice template ${type}: ${error.message}`);
    // An unknown type from the URL simply yields no template.
    if (templateMissing || !fetchedTemplate) notFound();

    // Collect all main tab documentIds
    const tabIds = fetchedTemplate.tabs.map((tab) => tab.documentId) ?? [];
    const subTabIds = getAllSubTabIds(fetchedTemplate.tabs, locale);

    const { tabs, error: tabsError } = await fetchTabs({
        locale,
        filters: { documentId: [...tabIds, ...subTabIds] }
    });

    // The tabs are the page's content -- without them the preview would render empty.
    if (tabsError)
        throw new Error(
            `Could not load tabs for protopractice template ${type}: ${tabsError.message}`
        );

    const ppTabs = sortTabsAndSubtabs(fetchedTemplate.tabs, tabs);

    if (ppTabs.length !== fetchedTemplate.tabs.length)
        throw new Error(
            `Something went wrong fetching and mapping tabs for protopractice template ${fetchedTemplate.identifier}. template has ${fetchedTemplate.tabs.length} tabs, mapped tabs are ${ppTabs.length}`
        );

    const template: ProtopracticeTemplate = {
        ...fetchedTemplate,
        tabs: ppTabs
    };

    return <PPPreviewDetailsScreen template={template} />;
}
