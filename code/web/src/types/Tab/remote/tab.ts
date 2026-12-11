import { RBuildingBlock } from '../../BuildingBlock/remote/building-block';
import { Localized, StrapiDocument, RTimeStamps } from '../../General';

interface RTab extends RTimeStamps, StrapiDocument, Localized<RTab> {
    identifier: string;
    tabLabel: string;
    content?: RBuildingBlock[];
    subtabsTitle: string | null;
    subtabs?: RTab[];
    isTeachersOnly: boolean | null;
}

export type { RTab };
