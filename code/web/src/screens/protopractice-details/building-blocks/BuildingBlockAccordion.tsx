import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { Collapse, Divider, Stack, StackProps } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { IconButton, SMASCHMarkdown } from '../../../components';
import { useSectionLink, useToggle } from '../../../hooks';
import { Body1, Row } from '../../../styles';
import { AccordionTile, BBAccordion } from '../../../types/BuildingBlock';
import { QRCodeModal } from '../qr-code-modal/QRCodeModal';
import { BuildingBlockIntroduction } from './components/BuildingBlockIntroduction';
import { AccordionContainer, BuildingBlockWrapper } from './styles';

interface Props extends StackProps {
    block: BBAccordion;
}

export const BuildingBlockAccordion = ({ block }: Props) => {
    const t_a11y = useTranslations('a11y');
    const [showQrCodeModal, toggleQRCodeModal] = useToggle(false);
    const blockId = 'accordion_' + block.id;
    const sectionLink = useSectionLink(blockId);
    const [expandedTile, setExpandedTile] = useState<number>();

    const renderAccordionTile = (tile: AccordionTile, index: number) => {
        const isExpanded = expandedTile === index;
        const arrowIcon = isExpanded ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />;
        const toggleTile = () => setExpandedTile(isExpanded ? undefined : index);

        return (
            <AccordionContainer key={tile.accordionTitle} onClick={toggleTile}>
                <Row px={2}>
                    <Body1 flex={1}>{tile.accordionTitle}</Body1>
                    <IconButton
                        aria-label={t_a11y('toggle_section', {
                            title: tile.accordionTitle
                        })}
                        aria-expanded={isExpanded}
                        icon={arrowIcon}
                        onClick={(e) => {
                            e.stopPropagation();
                            toggleTile();
                        }}
                    />
                </Row>
                <Divider flexItem />
                <Collapse in={isExpanded} sx={{ px: 2 }}>
                    <SMASCHMarkdown markdownText={tile.accordionText} />
                </Collapse>
            </AccordionContainer>
        );
    };

    return (
        <>
            <BuildingBlockWrapper id={blockId}>
                <BuildingBlockIntroduction
                    {...block}
                    openQRCodeModal={() => toggleQRCodeModal(true)}
                />
            </BuildingBlockWrapper>
            <Stack gap={1}>{block.accordions.map(renderAccordionTile)}</Stack>
            <QRCodeModal
                isOpen={showQrCodeModal}
                close={() => toggleQRCodeModal(false)}
                sectionLink={sectionLink}
            />
        </>
    );
};
