import { getLogger } from '../../../logger/logger';
import { mapBuildingBlocks } from '../../BuildingBlock';
import { Tab } from '../domain/tab';
import { RTab } from '../remote/tab';

const logger = getLogger('mapping');

export const mapTab = (rTab: RTab): Tab => {
    const {
        documentId,
        id,
        identifier,
        tabLabel,
        content,
        subtabsTitle,
        subtabs,
        isTeachersOnly,
        locale,
        localizations
    } = rTab;
    try {
        return {
            id,
            documentId,
            identifier,
            tabLabel,
            isTeachersOnly: !!isTeachersOnly,
            content: mapBuildingBlocks(content),
            subtabsTitle: subtabsTitle ?? undefined,
            subtabs: subtabs ? mapTabs(subtabs) : [],
            locale,
            localizations: mapTabs(localizations)
        };
    } catch (e) {
        logger.error({ err: e, tabId: documentId, identifier }, 'Could not map tab');
        throw e;
    }
};
export const mapTabs = (tabs?: RTab[]): Tab[] => (tabs ? tabs.map(mapTab) : []);
