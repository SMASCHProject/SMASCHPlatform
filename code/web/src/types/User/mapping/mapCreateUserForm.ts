import { RCreateUserBody } from '../remote/user';
import { RegistrationForm } from '../../../screens/signup/types';
import { makeStrapiRelation } from '../../../utils/mapping';

export const mapCreateUserFormToBody = (form: RegistrationForm): RCreateUserBody => {
    const email = form.email.value;
    const password = form.password.value;
    const firstname = form.firstname.value;
    const lastname = form.lastname.value;
    const school = form.school.value;
    const pronouns = form.pronouns.value;

    if (
        email === undefined ||
        pronouns === undefined ||
        firstname === undefined ||
        lastname === undefined ||
        password === undefined ||
        school === undefined
    ) {
        throw new Error('Mandatory values are missing in the data you tried to submit!');
    }

    // No `accountType`: registration always creates a teacher (CMS schema default), and the CMS
    // register allowlist no longer accepts the field -- the enum also contains `admin`.
    return {
        pronouns,
        firstname,
        lastname,
        username: email,
        email,
        password,
        school: makeStrapiRelation(school)
    };
};
