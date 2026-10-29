import { EditSchoolStep, SchoolForm } from '../../../screens/school-details/types';
import { PrivacyLevel } from '../../User';
import { RSchool } from '../remote/school';
import { mapEditSchoolForm } from './mapEditSchoolForm';
import { mapSchool } from './mapSchool';

const form = (interests: string[] | undefined, vision?: string) =>
    ({
        [EditSchoolStep.General]: {
            pupilCount: { value: 800 },
            pupilMinAge: { value: 10 },
            pupilMaxAge: { value: 18 },
            website: { value: 'https://example.org' },
            spokenLanguages: { value: [{ id: 1, localizations: [{ id: 2 }] }] },
            profileVisibility: { value: PrivacyLevel.School }
        },
        [EditSchoolStep.Interests]: {
            interests: { value: interests },
            vision: { value: vision },
            motivation: { value: undefined }
        }
    }) as unknown as SchoolForm;

describe('mapEditSchoolForm', () => {
    it('passes the general fields straight through', async () => {
        const body = await mapEditSchoolForm(form(['Musik', 'Sport']));

        expect(body).toMatchObject({
            pupilCount: 800,
            pupilMinAge: 10,
            pupilMaxAge: 18,
            website: 'https://example.org',
            profileVisibility: PrivacyLevel.School
        });
    });

    // makeLocalizedStrapiRelations keeps the translations of a language alongside the language.
    it('sends a language together with its localizations', async () => {
        const body = await mapEditSchoolForm(form(['Musik', 'Sport']));

        expect(body.spokenLanguages).toEqual({ set: ['1', '2'] });
    });

    /*
    Interests are stored as ONE comma-separated string in a single field. This is the encoding
    side, mapSchool is the decoding side -- the two only agree by convention.
    */
    it('joins the interests into one field', async () => {
        const body = await mapEditSchoolForm(form(['Musik', 'Sport']));

        expect(body.interests?.text).toEqual('Musik,Sport');
    });

    it('survives a round trip through mapSchool', async () => {
        const body = await mapEditSchoolForm(form(['Musik', 'Sport', 'Kunst']));

        const mapped = mapSchool({
            id: 1,
            documentId: 'school-1',
            name: 'Gesamtschule Beispielstadt',
            profileVisibility: PrivacyLevel.School,
            interests: body.interests
        } as unknown as RSchool);

        expect(mapped.interests.map(({ text }) => text)).toEqual(['Musik', 'Sport', 'Kunst']);
    });

    // The encoding has no escaping, so the separator inside a value splits it in two.
    it('loses an interest that contains a comma', async () => {
        const body = await mapEditSchoolForm(form(['Musik, Kunst']));

        const mapped = mapSchool({
            id: 1,
            documentId: 'school-1',
            name: 'Gesamtschule Beispielstadt',
            profileVisibility: PrivacyLevel.School,
            interests: body.interests
        } as unknown as RSchool);

        expect(mapped.interests.map(({ text }) => text)).toEqual(['Musik', 'Kunst']);
    });

    /*
    setLanguageForUGC never returns undefined -- an empty field becomes { text: '' }. Clearing the
    vision therefore writes an empty string rather than removing the value.
    */
    it('writes an empty string for a cleared text field', async () => {
        const body = await mapEditSchoolForm(form(undefined));

        expect(body.vision).toEqual({ text: '' });
        expect(body.motivation).toEqual({ text: '' });
        expect(body.interests).toEqual({ text: '' });
    });
});
