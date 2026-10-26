import { Stack } from '@mui/material';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { fetchContacts } from '../../../../api/contacts/fetchContacts';
import { fetchFaqs } from '../../../../api/faqs/fetchFaqs';
import { ServiceScreen } from '../../../../screens/service/ServiceScreen';
import { getLogger } from '../../../../logger/logger';

const logger = getLogger('ServiceCenterPage');

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'navigation_footer' });

    return { title: t('help_title') };
}

export default async function ServiceCenter(req: { params: Promise<{ locale: string }> }) {
    const { faqs, error } = await fetchFaqs({ locale: (await req.params).locale });

    // The FAQs are what this page is about -- an empty list on failure would claim there are none.
    if (error) throw new Error(`Could not load FAQs: ${error.message}`);

    // The contacts are an extra section; its failure must not take the page down.
    const { contacts, error: contactsError } = await fetchContacts();
    if (contactsError)
        logger.error({ err: contactsError }, 'Service center: could not load contacts');

    return (
        <Stack maxWidth={'1128px'}>
            <ServiceScreen faqs={faqs} contacts={contacts} />
        </Stack>
    );
}
