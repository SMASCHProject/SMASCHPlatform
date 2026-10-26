import { CardProps, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { FaqTile } from '../../../components';
import { useBreakpoint } from '../../../hooks';
import { H4, H5, H6, WrapContainer } from '../../../styles';
import { Faq, FaqCategory } from '../../../types';
import { ServiceScreenTileContainer } from './styles';

interface Props extends CardProps {
    faqs: Faq[];
    hasSharpCorners: boolean;
}

interface SortedFaqs {
    [FaqCategory.Platform]: Faq[];
    [FaqCategory.Analog]: Faq[];
    [FaqCategory.School]: Faq[];
    [FaqCategory.Privacy]: Faq[];
}

const ServiceScreenFaqTile = ({ faqs, hasSharpCorners, ...cardProps }: Props) => {
    const breakpoint = useBreakpoint();
    const t = useTranslations('navigation_footer');
    const [openedFaq, setOpenFaq] = useState<string | null>(null);

    const sortedFaqs = faqs.reduce(
        (sorted, faq) => {
            switch (faq.category) {
                case FaqCategory.Platform:
                    sorted[FaqCategory.Platform].push(faq);
                    break;
                case FaqCategory.Analog:
                    sorted[FaqCategory.Analog].push(faq);
                    break;
                case FaqCategory.School:
                    sorted[FaqCategory.School].push(faq);
                    break;
                case FaqCategory.Privacy:
                    sorted[FaqCategory.Privacy].push(faq);
                    break;
            }
            return sorted;
        },
        {
            [FaqCategory.Platform]: [],
            [FaqCategory.Analog]: [],
            [FaqCategory.School]: [],
            [FaqCategory.Privacy]: []
        } as SortedFaqs
    );

    const renderFaqSection = (category: FaqCategory) => {
        if (sortedFaqs[category].length === 0) return null;
        return (
            <Stack key={category} gap={2}>
                <H6 component='h3'>{t(`faq_category_${category}`)}</H6>
                {sortedFaqs[category].map((faq) => (
                    <FaqTile
                        key={faq.documentId}
                        faq={faq}
                        isExpanded={openedFaq === faq.documentId}
                        setExpandedFaq={setOpenFaq}
                    />
                ))}
            </Stack>
        );
    };

    return (
        <ServiceScreenTileContainer
            breakpoint={breakpoint}
            sharpCorners={hasSharpCorners}
            {...cardProps}
        >
            <WrapContainer gap={2} mb={2}>
                <H4 component='h2' noWrap>
                    {t('faq_title')}
                </H4>
                <H5 noWrap>{t('faq_subtitle')}</H5>
            </WrapContainer>
            {renderFaqSection(FaqCategory.Platform)}
            {renderFaqSection(FaqCategory.Analog)}
            {renderFaqSection(FaqCategory.School)}
            {renderFaqSection(FaqCategory.Privacy)}
        </ServiceScreenTileContainer>
    );
};

export { ServiceScreenFaqTile };
