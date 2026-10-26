'use client';
import { useBreakpoint } from '../../hooks';
import { FooterBox, FooterSection } from './styles';
import { LabelLargeLink, WrapContainer } from '../../styles';
import { ROUTES } from '../../../constants';
import { useTranslations } from 'next-intl';
import { Copyright } from '../svgs';

const Footer = () => {
    const t = useTranslations('navigation_footer');
    const breakpoint = useBreakpoint();

    return (
        // A real contentinfo landmark instead of an aria-label: FooterBox is a styled(Box) and
        // therefore renders a role-less div -- most screen readers ignore an aria-label on that.
        // A single contentinfo landmark needs no additional name.
        <FooterBox component='footer' breakpoint={breakpoint}>
            <FooterSection breakpoint={breakpoint}>
                <WrapContainer gap={5}>
                    <LabelLargeLink href={ROUTES.Contact}>{t('contact')}</LabelLargeLink>
                    <LabelLargeLink href={ROUTES.Imprint}>{t('imprint')}</LabelLargeLink>
                    <LabelLargeLink href={ROUTES.Privacy}>{t('privacy')}</LabelLargeLink>
                    <LabelLargeLink href={ROUTES.FAQ}>{t('faq')}</LabelLargeLink>
                </WrapContainer>
            </FooterSection>
            <Copyright />
        </FooterBox>
    );
};

export { Footer };
