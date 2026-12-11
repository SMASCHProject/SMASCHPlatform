import { FormInput, NestedSchoolMember } from '../../../types';
import { School } from '../../../types/School';

interface Form {
    [name: string]: FormInput<unknown>;
}

export enum CreatePPStep {
    General,
    Participants,
    GroupAccounts
}

interface PPGeneralForm extends Form {
    templateId: FormInput<string>;
    title: FormInput<string>;
}

interface PPParticipantsForm extends Form {
    school1: FormInput<School>;
    school2: FormInput<School>;
    members1: FormInput<NestedSchoolMember[]>;
    members2: FormInput<NestedSchoolMember[]>;
}

interface PupilAccountForm extends Form {
    groupname: FormInput<string>;
    password: FormInput<string>;
}

interface PPPupilsForm extends Form {
    pupilAccounts1: FormInput<PupilAccountForm[]>;
    pupilAccounts2: FormInput<PupilAccountForm[]>;
}

type ProtopracticeForm = {
    [CreatePPStep.General]: PPGeneralForm;
    [CreatePPStep.Participants]: PPParticipantsForm;
    [CreatePPStep.GroupAccounts]: PPPupilsForm;
};

interface StepProps<StepForm extends Form> {
    form: StepForm;
    updateForm: (key: string, value: unknown) => void;
}

export type {
    ProtopracticeForm,
    PPPupilsForm,
    StepProps,
    PPGeneralForm,
    PPParticipantsForm,
    PupilAccountForm
};
