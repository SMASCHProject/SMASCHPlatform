import { Language } from '../../../types/Language';
import { Subject } from '../../../types/Subject';
import { PrivacyLevel, Pronouns } from '../../../types';

type FormInput<T> = {
    value?: T;
    hasError?: boolean;
    isMandatory?: boolean;
};

interface Form {
    [name: string]: FormInput<unknown>;
}

interface ProfileForm extends Form {
    pronouns: FormInput<Pronouns>;
    firstname: FormInput<string>;
    lastname: FormInput<string>;
    function: FormInput<string | undefined>;
    languages: FormInput<Language[]>;
    subjects: FormInput<Subject[]>;
    additionalRole: FormInput<string | undefined>;
    interests: FormInput<string | undefined>;
    profileVisibility: FormInput<PrivacyLevel>;
    allowedToContact: FormInput<PrivacyLevel>;
}

export type { ProfileForm };
