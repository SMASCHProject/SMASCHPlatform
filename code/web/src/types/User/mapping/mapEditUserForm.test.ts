import { ProfileForm } from '../../../screens/profile/edit-modal/types';
import { PrivacyLevel } from '../domain/user';
import { mapEditUserFormToUserBody } from './mapEditUserForm';

describe('mapEditUserFormToUserBody', () => {
    it('maps the fields it is given', async () => {
        const body = await mapEditUserFormToUserBody({
            firstname: { value: 'Carina' },
            lastname: { value: 'König' },
            allowedToContact: { value: PrivacyLevel.Everybody },
            profileVisibility: { value: PrivacyLevel.School },
            subjects: { value: [{ id: 5, localizations: [{ id: 6 }] }] }
        } as unknown as Partial<ProfileForm>);

        expect(body).toMatchObject({
            firstname: 'Carina',
            lastname: 'König',
            allowedToContact: PrivacyLevel.Everybody,
            profileVisibility: PrivacyLevel.School
        });
        expect(body.subjects).toEqual({ set: ['5', '6'] });
    });

    /*
    The form is a Partial: the profile dialog submits only the section that was edited. Everything
    absent has to stay absent -- Strapi would otherwise overwrite it.
    */
    it('leaves untouched fields undefined', async () => {
        const body = await mapEditUserFormToUserBody({ firstname: { value: 'Carina' } });

        expect(body.lastname).toBeUndefined();
        expect(body.pronouns).toBeUndefined();
        expect(body.profileVisibility).toBeUndefined();
    });

    /*
    ...including the three user-generated-content fields. They run through setLanguageForUGC,
    which answers an absent value with { text: '' } -- sending that would clear the user's job,
    additional role and interests whenever another section was saved.
    */
    it('leaves the three text fields out when they were not edited', async () => {
        const body = await mapEditUserFormToUserBody({ firstname: { value: 'Carina' } });

        expect(body.job).toBeUndefined();
        expect(body.additionalRole).toBeUndefined();
        expect(body.interests).toBeUndefined();
    });

    it('writes an empty value only when the field was submitted empty', async () => {
        const body = await mapEditUserFormToUserBody({
            function: { value: '' }
        } as Parameters<typeof mapEditUserFormToUserBody>[0]);

        expect(body.job).toEqual({ text: '' });
        expect(body.interests).toBeUndefined();
    });

    /*
    ...and the two relations. `{ set: [] }` clears them, so saving the name alone used to wipe the
    user's languages and subjects.
    */
    it('leaves the relations out when they were not edited', async () => {
        const body = await mapEditUserFormToUserBody({ firstname: { value: 'Carina' } });

        expect(body.spokenLanguages).toBeUndefined();
        expect(body.subjects).toBeUndefined();
    });

    it('clears a relation only when it was submitted empty', async () => {
        const body = await mapEditUserFormToUserBody({
            languages: { value: undefined }
        } as unknown as Partial<ProfileForm>);

        expect(body.spokenLanguages).toEqual({ set: [] });
        expect(body.subjects).toBeUndefined();
    });
});
