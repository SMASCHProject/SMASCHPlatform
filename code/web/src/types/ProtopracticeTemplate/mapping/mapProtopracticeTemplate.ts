import { getLogger } from '../../../logger/logger';
import { removeEmptyValues } from '../../../utils';
import { mapTabs } from '../../Tab';
import {
    NestedProtopracticeTemplate,
    ProtopracticeTemplate
} from '../domain/protopractice-template';
import { RProtopracticeTemplate } from '../remote/protopractice-template';

const logger = getLogger('mapping');

export const mapNestedProtopracticeTemplate = (
    rProtopractice: RProtopracticeTemplate
): NestedProtopracticeTemplate | undefined => {
    const { id, documentId, identifier, name } = rProtopractice;

    if (!identifier) {
        logger.error({ templateId: documentId }, 'Protopractice template has no identifier');
        return undefined;
    }

    return { id, documentId, identifier, name };
};

export const mapProtopracticeTemplate = (
    rProtopractice: RProtopracticeTemplate
): ProtopracticeTemplate | undefined => {
    const nested = mapNestedProtopracticeTemplate(rProtopractice);
    if (!nested) return undefined;

    return {
        ...nested,
        tabs: mapTabs(rProtopractice.tabs)
    };
};
export const mapProtopracticeTemplates = (
    rProtopractices?: RProtopracticeTemplate[]
): ProtopracticeTemplate[] => {
    if (!rProtopractices) return [];
    return removeEmptyValues(
        rProtopractices.map((rProtopractice) => mapProtopracticeTemplate(rProtopractice))
    );
};
