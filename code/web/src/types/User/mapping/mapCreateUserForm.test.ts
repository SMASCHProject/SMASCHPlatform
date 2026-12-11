import { RegistrationForm } from '../../../screens/signup/types';
import { Pronouns } from '../domain/user';
import { mapCreateUserFormToBody } from './mapCreateUserForm';

const form = (overrides: Record<string, unknown> = {}) =>
    ({
        email: { value: 'alex.beispiel@example.org' },
        password: { value: 'a-password' },
        firstname: { value: 'Alex' },
        lastname: { value: 'Beispiel' },
        school: { value: { id: 10 } },
        pronouns: { value: Pronouns.She },
        ...overrides
    }) as unknown as RegistrationForm;

describe('mapCreateUserFormToBody', () => {
    // The CMS identifies teachers by username; sign-up has no separate field for it. The account
    // type is not sent: the CMS defaults it to teacher and its register allowlist rejects the
    // field, because the enum also contains `admin`.
    it('uses the email as the username and sends no account type', () => {
        expect(mapCreateUserFormToBody(form())).toEqual({
            pronouns: Pronouns.She,
            firstname: 'Alex',
            lastname: 'Beispiel',
            username: 'alex.beispiel@example.org',
            email: 'alex.beispiel@example.org',
            password: 'a-password',
            school: { set: ['10'] }
        });
    });

    it.each([['email'], ['password'], ['firstname'], ['lastname'], ['school'], ['pronouns']])(
        'refuses a form without %s',
        (field) => {
            expect(() => mapCreateUserFormToBody(form({ [field]: {} }))).toThrow(
                'Mandatory values are missing'
            );
        }
    );
});
