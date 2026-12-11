import { StrapiQueryOptions } from '../../../utils';
import { RTimeStamps, StrapiDocument, StrapiRelation, StrapiRelations } from '../../General';
import { RProtopracticeTemplate } from '../../ProtopracticeTemplate/remote/protopractice-template';
import { RSchool } from '../../School';
import { RTab } from '../../Tab/remote/tab';
import { RUser } from '../../User';

interface RProtopracticeBase {
    title: string;
    owners?: RUser[];
    members?: RUser[];
    schools?: RSchool[];
}

interface RPopulatedProtopracticeAttributes {
    base: RProtopracticeBase;
    tabs: RTab[];
    template?: RProtopracticeTemplate;
}

interface RUnpopulatedProtopracticeAttributes {
    isFinished: boolean;
    // Set by the CMS on a protopractice the caller does not take part in: only title, template
    // and schools, no owners, members or tabs (`toSummary` in the protopractic controller).
    isSummary?: boolean;
}

type RProtopractice = StrapiDocument &
    RTimeStamps &
    RUnpopulatedProtopracticeAttributes &
    Partial<RPopulatedProtopracticeAttributes>;

export enum ProtopracticePopulation {
    Basic,
    Full
}

type ProtopracticeQueryOptions = StrapiQueryOptions & {
    populateVariant?: ProtopracticePopulation;
};

// No email: the CMS derives the account's recovery address from the owners of its school
// (`resolveRecoveryEmails` / `createAccounts`) and ignores one sent in the body.
interface RCreateGroupAccountBody {
    groupname: string;
    password: string;
    school: StrapiRelation;
}

interface RUpdateGroupAccountBody {
    id: number;
    username?: string;
    password?: string;
}

interface RCreateProtopracticeBody {
    base: {
        title: string;
        owners: StrapiRelations;
        members: StrapiRelations;
        schools: StrapiRelations;
    };
    // documentId of the pp-template; the CMS connects the relation.
    template: string;
    // Sent for CMS-side logging only; the relation is set via `template`.
    templateIdentifier: string;
    groupAccounts: RCreateGroupAccountBody[];
}

type RUpdateProtopracticeBody = Pick<RCreateProtopracticeBody, 'base'>;

export type {
    ProtopracticeQueryOptions,
    RCreateGroupAccountBody,
    RCreateProtopracticeBody,
    RProtopractice,
    RProtopracticeBase,
    RUpdateGroupAccountBody,
    RUpdateProtopracticeBody
};
