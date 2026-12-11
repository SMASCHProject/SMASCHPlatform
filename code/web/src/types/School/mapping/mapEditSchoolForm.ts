import { EditSchoolStep, SchoolForm } from '../../../screens/school-details/types';
import { makeLocalizedStrapiRelations } from '../../../utils/mapping';
import { setLanguageForUGC } from '../../../utils/translate';
import { PrivacyLevel } from '../../User';
import { RSchoolBody } from '../remote/school';

export const mapEditSchoolForm = async (forms: SchoolForm): Promise<Partial<RSchoolBody>> => {
    const generalStep = forms[EditSchoolStep.General];
    const interestStep = forms[EditSchoolStep.Interests];

    const interestsText = { text: interestStep.interests.value?.join(',') };
    const visionText = { text: interestStep.vision.value };
    const motivationText = { text: interestStep.motivation.value };

    return {
        pupilCount: generalStep.pupilCount.value,
        pupilMinAge: generalStep.pupilMinAge.value,
        pupilMaxAge: generalStep.pupilMaxAge.value,
        website: generalStep.website.value,
        spokenLanguages: makeLocalizedStrapiRelations(generalStep.spokenLanguages.value),
        profileVisibility: generalStep.profileVisibility.value as PrivacyLevel,
        interests: await setLanguageForUGC(interestsText),
        vision: await setLanguageForUGC(visionText),
        motivation: await setLanguageForUGC(motivationText)
    };
};
