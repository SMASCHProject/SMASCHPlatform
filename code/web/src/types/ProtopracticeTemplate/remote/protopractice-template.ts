import { StrapiQueryOptions } from '../../../utils';
import { RTab } from '../../Tab/remote/tab';
import { Localized, StrapiDocument, RTimeStamps } from '../../General';
import { ProtopracticeTemplatePopulation } from '../domain/protopractice-template';

interface RProtopracticeTemplate
    extends StrapiDocument, RTimeStamps, Localized<RProtopracticeTemplate> {
    identifier: string;
    name: string;
    tabs?: RTab[];
}

type ProtopracticeTemplateQueryOptions = StrapiQueryOptions & {
    populateVariant: ProtopracticeTemplatePopulation;
};
export type { RProtopracticeTemplate, ProtopracticeTemplateQueryOptions };
