import { StrapiComponent } from '../../General';
import { RMarkdownText } from '../../MarkDownText';
import { BuildingBlockType } from '../domain';
import { RBuildingBlockBase } from './building-block';

interface RAccordionTile extends StrapiComponent {
    accordionTitle: string;
    accordionText: RMarkdownText;
}

interface RBBAccordion extends RBuildingBlockBase {
    __component: BuildingBlockType.Accordion;
    accordions: RAccordionTile[];
}

export type { RBBAccordion };
