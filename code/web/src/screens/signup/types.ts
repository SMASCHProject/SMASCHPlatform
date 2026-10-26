import { Form, FormInput, Pronouns } from '../../types';
import { SignupSchool } from '../../types/School';

export interface RegistrationForm extends Form {
    pronouns: FormInput<Pronouns>;
    firstname: FormInput<string>;
    lastname: FormInput<string>;
    email: FormInput<string>;
    password: FormInput<string>;
    school: FormInput<SignupSchool>;
}
