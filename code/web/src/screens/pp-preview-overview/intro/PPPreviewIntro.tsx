import { Close } from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { IconButton } from '../../../components';
import { DashboardSkeletonSVG } from '../../../components/svgs/DashboardSkeletonSVG';
import { useToggle } from '../../../hooks';
import { Body1, Body1Link, Column, H5 } from '../../../styles';
import { getCookieValue, setCookie } from '../../../utils';
import { BackdropWrapper, IntroContainer, IntroTextContainer } from '../styles';

export const PPPreviewIntroduction = () => {
    const t = useTranslations('pp');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const [isVisible, setIsVisible] = useToggle(false);

    useEffect(() => {
        const hasClosedIntroduction = getCookieValue('hide_preview_introduction');
        if (hasClosedIntroduction !== '1') setIsVisible(true);
    });

    const hideIntroduction = () => {
        setCookie('hide_preview_introduction', '1', 365);
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <BackdropWrapper>
            <IntroContainer>
                <IntroTextContainer width={'100%'} gap={1}>
                    <Column gap={1} sx={{ flex: 1 }}>
                        <H5 component='h2'>{t('preview_intro_title')}</H5>
                        <Body1>
                            {t('preview_intro_text')}
                            <Body1Link href='/protopractices'>{t('preview_intro_link')}</Body1Link>.
                        </Body1>{' '}
                    </Column>
                    <DashboardSkeletonSVG sx={{ flex: 1 }} />
                </IntroTextContainer>
                <IconButton
                    aria-label={t_a11y('hide_introduction')}
                    icon={<Close />}
                    onClick={hideIntroduction}
                />
            </IntroContainer>
        </BackdropWrapper>
    );
};
