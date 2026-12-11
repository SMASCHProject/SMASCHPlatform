'use client';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { CardProps, Collapse, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { IconButton } from '..';
import { Body1, Body2, Column, Row } from '../../styles';
import { Faq } from '../../types/FAQ';

interface Props extends CardProps {
    faq: Faq;
    isExpanded: boolean;
    setExpandedFaq: (id: string | null) => void;
}

const FaqTile = ({ faq, isExpanded, setExpandedFaq, ...cardProps }: Props) => {
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const arrowIcon = isExpanded ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />;
    const toggleFaq = () => setExpandedFaq(isExpanded ? null : faq.documentId);

    return (
        <Stack onClick={toggleFaq} {...cardProps} sx={{ ...cardProps.sx, cursor: 'pointer' }}>
            <Column>
                <Row>
                    <Body1 flex={1}>{faq.title}</Body1>
                    <IconButton
                        aria-label={t_a11y('toggle_section', { title: faq.title })}
                        aria-expanded={isExpanded}
                        icon={arrowIcon}
                        onClick={(e) => {
                            e.stopPropagation();
                            toggleFaq();
                        }}
                    />
                </Row>
                <Collapse in={isExpanded}>
                    <Body2 whiteSpace={'pre-line'} mt={1} color='text.secondary'>
                        {faq.description}
                    </Body2>
                </Collapse>
            </Column>
        </Stack>
    );
};

export { FaqTile };
