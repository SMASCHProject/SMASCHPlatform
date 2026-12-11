import { FetchFailure, StrapiDocument, TimeStampAttributes } from '../../General';
import { NestedProtopracticeTemplate } from '../../ProtopracticeTemplate/domain/protopractice-template';
import { School } from '../../School';
import { Tab } from '../../Tab';
import { NestedSchoolMember } from '../../User';

export enum ProtopracticePOV {
    Preview = 'preview',
    Admin = 'admin',
    Member = 'member',
    GuestSuperAdmin = 'guest_super_admin',
    GuestTeacher = 'guest_teacher',
    PupilsGroup = 'pupils_group',
    Unknown = 'unknown'
}

interface Protopractice extends StrapiDocument, TimeStampAttributes {
    title: string;
    owners: NestedSchoolMember[];
    members: NestedSchoolMember[];
    schools: School[];
    // Optional on purpose: an unpublished or deleted template resolves to nothing, and the card
    // degrades to the neutral pattern rather than breaking.
    template?: NestedProtopracticeTemplate;
    tabs: Tab[];
    isFinished: boolean;
    // A protopractice the user does not take part in, as listed on school and profile pages:
    // owners, members and tabs are empty because the CMS leaves them out, not because there are
    // none.
    isSummary?: boolean;
}

type FetchProtopracticesInternalResponse = {
    protopractices: Protopractice[];
    error?: Error;
};

type FetchProtopracticeInternalResponse = { protopractice?: Protopractice } & FetchFailure;

export type {
    Protopractice,
    FetchProtopracticeInternalResponse,
    FetchProtopracticesInternalResponse
};
