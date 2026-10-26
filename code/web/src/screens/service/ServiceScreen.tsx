'use client';

import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { ContentHeader } from '../../components';
import { useBreakpoint } from '../../hooks';
import { Contact, Faq, isCompact } from '../../types';
import { ServiceScreenContactTile } from './tiles/ServiceScreenContactTile';
import { ServiceScreenFaqTile } from './tiles/ServiceScreenFaqTile';

type Props = {
    faqs: Faq[];
    contacts: Contact[];
};

export const ServiceScreen = ({ faqs, contacts }: Props) => {
    const t = useTranslations('navigation_footer');
    const breakpoint = useBreakpoint();
    const isCompactScreen = isCompact(breakpoint);

    return (
        <Stack mb={2} px={isCompactScreen ? 2 : 3}>
            <ContentHeader py={2} title={t('help_title')} />
            <Stack gap={3}>
                {contacts.length > 0 && (
                    <ServiceScreenContactTile
                        contact={contacts[0]}
                        hasSharpCorners={isCompactScreen}
                    />
                )}

                <ServiceScreenFaqTile faqs={faqs} hasSharpCorners={isCompactScreen} />
            </Stack>
        </Stack>
    );
};
