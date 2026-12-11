import { BBAccordion } from '../domain/bb-accordion';
import { RBBAccordion } from '../remote/bb-accordion';

export const mapBBAccordion = (buildingBlock: RBBAccordion): BBAccordion => {
    const { id, blockTitle, __component, blockDescription, showQrCode } = buildingBlock;
    return {
        id,
        type: __component,
        blockTitle: blockTitle ?? undefined,
        blockDescription: blockDescription ?? undefined,
        accordions:
            buildingBlock.accordions?.map(({ accordionTitle, accordionText }) => ({
                accordionTitle,
                accordionText
            })) ?? [],
        showQrCode: !!showQrCode
    };
};
