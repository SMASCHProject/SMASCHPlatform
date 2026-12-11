import { ProfileForm } from '../../../screens/profile/edit-modal/types';
import { makeLocalizedStrapiRelations } from '../../../utils/mapping';
import { setLanguageForUGC } from '../../../utils/translate';
import { ROwnProfileBody } from '../remote/user';

/*
The dialog submits only the section that was edited, so every absent field has to stay absent --
Strapi overwrites what it is sent. setLanguageForUGC answers an absent value with { text: '' }, and
makeLocalizedStrapiRelations an absent list with { set: [] } -- which is why the three text fields
and both relations are only mapped when the form actually carried them.
*/
export const mapEditUserFormToUserBody = async (
    form: Partial<ProfileForm>
): Promise<ROwnProfileBody> => {
    const mapUGC = async (input?: { value?: string }) =>
        input ? await setLanguageForUGC({ text: input.value }) : undefined;
    const mapRelations = <T extends Parameters<typeof makeLocalizedStrapiRelations>[0]>(input?: {
        value?: T;
    }) => (input ? makeLocalizedStrapiRelations(input.value) : undefined);

    return {
        firstname: form.firstname?.value,
        lastname: form.lastname?.value,
        pronouns: form.pronouns?.value,
        job: await mapUGC(form.function),
        additionalRole: await mapUGC(form.additionalRole),
        interests: await mapUGC(form.interests),
        spokenLanguages: mapRelations(form.languages),
        subjects: mapRelations(form.subjects),
        allowedToContact: form.allowedToContact?.value,
        profileVisibility: form.profileVisibility?.value
    };
};
