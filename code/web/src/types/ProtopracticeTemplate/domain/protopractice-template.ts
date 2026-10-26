import { FetchFailure, StrapiDocument } from '../../General';
import { Tab } from '../../Tab';

interface NestedProtopracticeTemplate extends StrapiDocument {
    identifier: string;
    name: string;
}

interface ProtopracticeTemplate extends NestedProtopracticeTemplate {
    tabs: Tab[];
}

type FetchProtopracticeTemplatesInternalResponse = {
    templates: ProtopracticeTemplate[];
    error?: Error;
};

type FetchProtopracticeTemplateInternalResponse = {
    template?: ProtopracticeTemplate;
} & FetchFailure;

export enum ProtopracticeTemplatePopulation {
    None,
    Full
}

export type {
    NestedProtopracticeTemplate,
    ProtopracticeTemplate,
    FetchProtopracticeTemplatesInternalResponse,
    FetchProtopracticeTemplateInternalResponse
};
