'use client';

import { useBreakpoint } from '../../hooks';
import { useTranslations } from 'next-intl';
import { isCompact, LocalizedMarkdownText } from '../../types';
import { Card, Stack } from '@mui/material';
import { ContentHeader, SMASCHMarkdown } from '../../components';

type Props = {
    imprint: LocalizedMarkdownText;
};

const ImprintScreen = ({ imprint }: Props) => {
    const breakpoint = useBreakpoint();
    const t = useTranslations('navigation_footer');
    const isCompactScreen = isCompact(breakpoint);

    if (!imprint) return null;

    return (
        <Stack pb={4} px={isCompactScreen ? 2 : 3}>
            <ContentHeader py={2} title={t('imprint')} />
            <Card sx={{ px: 3, py: 1 }}>
                <SMASCHMarkdown markdownText={imprint.text.replaceAll('\n', '  \n ')} />
            </Card>
        </Stack>
    );
};

export { ImprintScreen };
