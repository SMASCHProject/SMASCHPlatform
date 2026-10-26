'use client';

import { useBreakpoint } from '../../hooks';
import { useTranslations } from 'next-intl';
import { isCompact } from '../../types';
import { Card, Stack } from '@mui/material';
import { LocalizedMarkdownText } from '../../types/MarkDownText';
import { ContentHeader, SMASCHMarkdown } from '../../components';

type Props = {
    privacy: LocalizedMarkdownText;
};

const PrivacyScreen = ({ privacy }: Props) => {
    const breakpoint = useBreakpoint();
    const t = useTranslations('navigation_footer');
    const isCompactScreen = isCompact(breakpoint);

    if (!privacy) return null;

    return (
        <Stack pb={4} px={isCompactScreen ? 2 : 3}>
            <ContentHeader py={2} title={t('privacy')} />
            <Card sx={{ px: 3, py: 1 }}>
                <SMASCHMarkdown markdownText={privacy.text.replaceAll('\n', '  \n ')} />
            </Card>
        </Stack>
    );
};

export { PrivacyScreen };
