import { BuildingBlock } from '../../BuildingBlock';
import { Localized, StrapiDocument } from '../../General';

type FetchTabsInternalResponse = {
    tabs: Tab[];
    error?: Error;
};

interface Tab extends StrapiDocument, Localized<Tab> {
    identifier: string;
    tabLabel: string;
    content?: BuildingBlock[];
    subtabsTitle?: string;
    subtabs: Tab[];
    isTeachersOnly: boolean;
}

export type { Tab, FetchTabsInternalResponse };
