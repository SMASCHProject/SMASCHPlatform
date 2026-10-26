import { MarkdownText } from '../../MarkDownText';
import { BuildingBlockBase, BuildingBlockType } from './building-block';

interface AccordionTile {
    accordionTitle: string;
    accordionText: MarkdownText;
}

interface BBAccordion extends BuildingBlockBase {
    type: BuildingBlockType.Accordion;
    accordions: AccordionTile[];
}

export type { BBAccordion, AccordionTile };
