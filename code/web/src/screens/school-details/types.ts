import { FormInput, MixedMedia, PrivacyLevel } from '../../types';
import { Language } from '../../types/Language';
import { PupilCount } from '../../types/School';

interface Form {
    [name: string]: FormInput<unknown>;
}

export enum EditSchoolStep {
    General,
    Gallery,
    Interests
}

interface SchoolGeneralForm extends Form {
    pupilCount: FormInput<PupilCount>;
    pupilMinAge: FormInput<number>;
    pupilMaxAge: FormInput<number>;
    website: FormInput<string | undefined>;
    spokenLanguages: FormInput<Language[]>;
    profileVisibility: FormInput<PrivacyLevel>;
}

interface SchoolGalleryForm extends Form {
    galleryImages: FormInput<MixedMedia[] | undefined>;
}

interface SchoolInteresForm extends Form {
    interests: FormInput<string[]>;
    interestsMedia: FormInput<MixedMedia[] | undefined>;
    vision: FormInput<string | undefined>;
    visionMedia: FormInput<MixedMedia[] | undefined>;
    motivation: FormInput<string | undefined>;
    motivationMedia: FormInput<MixedMedia[] | undefined>;
}

interface SchoolForm {
    [EditSchoolStep.General]: SchoolGeneralForm;
    [EditSchoolStep.Gallery]: SchoolGalleryForm;
    [EditSchoolStep.Interests]: SchoolInteresForm;
}

export type { SchoolForm, Form };
