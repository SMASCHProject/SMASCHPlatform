'use client';

import { Stack } from '@mui/material';
import { produce } from 'immer';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { ROUTES } from '../../../constants';
import { createUser } from '../../api/users/createUser';
import { FilledButton, SMASCHSelect, SMASCHTextField, TextButton } from '../../components';
import { MandatoryInputHint } from '../../components/inputs';
import { PasswordHints } from '../../components/password-input/PasswordHint';
import { PasswordInput } from '../../components/password-input/PasswordInput';
import { useBreakpoint, useToggle } from '../../hooks';
import { useNavigateTo } from '../../hooks/useNavigateTo';
import { getLogger } from '../../logger/logger';
import { Body1, Body1Bold, Center } from '../../styles';
import { SignupSchool } from '../../types/School';
import { mapCreateUserFormToBody, Pronouns } from '../../types/User';
import { isEmail, isObjectEmpty } from '../../utils';
import { checkPassword, PasswordCheck } from '../../utils/regex';
import { SignupCardContainer, SwitchRow } from './styles';
import { RegistrationForm } from './types';

const logger = getLogger('signup');

interface Props {
    schools: SignupSchool[];
}

enum RegisterState {
    Initial,
    Registered,
    Error
}

const SignupScreen = ({ schools }: Props) => {
    const t_general = useTranslations('general');
    const t_register = useTranslations('register_login');
    const t_profile = useTranslations('profile');
    const t_error = useTranslations('error');
    const breakpoint = useBreakpoint();
    const navigateTo = useNavigateTo();
    const [registerState, setRegisterState] = useState<RegisterState>(RegisterState.Initial);
    const [passwordHasError, setPasswordHasError] = useToggle();
    const [passwordCheck, setPasswordCheck] = useState<PasswordCheck>({
        length: false,
        capitalAndLowerCase: false,
        number: false,
        sign: false
    });
    const [passwordFocusEnd, setPasswordFocusEnd] = useToggle();
    const [mandatoryDirty, setMandatoryDirty] = useState({
        firstnameDirty: false,
        lastnameDirty: false,
        emailDirty: false,
        passwordDirty: false
    });

    const initialForm = {
        pronouns: { value: Pronouns.None, isMandatory: true },
        firstname: { value: '', isMandatory: true },
        lastname: { value: '', isMandatory: true },
        email: { value: '', isMandatory: true },
        password: { value: '', isMandatory: true },
        school: { value: undefined, isMandatory: true }
    };

    const [form, updateForm] = useState<RegistrationForm>(initialForm);

    const formHasError = (form: RegistrationForm) => {
        return !!Object.keys(form).find((inputName) => {
            const { isMandatory, hasError, value } = form[inputName];
            const isEmptyArrayValue = Array.isArray(value) && value.length === 0;
            const mandatoryValueMissing =
                isMandatory && (isEmptyArrayValue || isObjectEmpty(value));
            return hasError || mandatoryValueMissing;
        });
    };

    const isSubmitDisabled = useMemo(() => formHasError(form), [form]);

    const updateFormValue = (input: string, value: unknown) => {
        updateForm((state) =>
            produce(state, (draft) => {
                if (!draft[input]) {
                    logger.warn({ input }, 'Form input not found in state');
                    return;
                }
                draft[input].value = value;
            })
        );
    };

    const updateErrorState = (input: string, hasError: boolean) =>
        updateForm((state) =>
            produce(state, (draft) => {
                if (!draft[input]) {
                    logger.warn({ input }, 'Form input not found in state');
                    return;
                }
                draft[input].hasError = hasError;
            })
        );

    async function onSubmit() {
        const mappedUser = mapCreateUserFormToBody(form);
        const res = await createUser(mappedUser);
        if (!res.ok) setRegisterState(RegisterState.Error);
        else setRegisterState(RegisterState.Registered);
    }

    const handleChange = ({ target }: React.ChangeEvent<HTMLInputElement>) =>
        updateFormValue(target.name, target.value);

    const handlePasswordChange = ({
        target
    }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const newPassword = target.value;
        updateFormValue(target.name, newPassword);
        if (newPassword && newPassword.length > 0) {
            const updatedPasswordCheck = checkPassword(newPassword);
            const hasError = Object.values(updatedPasswordCheck).some((value) => value === false);

            updateErrorState('password', hasError);
            setPasswordHasError(hasError);
            setPasswordCheck(updatedPasswordCheck);
        }
    };

    const validateEmail = ({
        target
    }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        updateFormValue('email', target.value);
        updateErrorState('email', !isEmail(target.value));
    };

    const onSchoolChange = ({ target }: React.ChangeEvent<HTMLInputElement>) => {
        const school = schools.find((s) => s.documentId === target.value);
        updateFormValue('school', school);
    };

    const emailHasError =
        form.email.hasError && form.email.value !== undefined && form.email.value.length > 0;

    const renderPersonalInfoSection = () => (
        <Stack gap={2}>
            <Body1Bold>{t_general('personal_info')}</Body1Bold>
            <SMASCHSelect
                sx={{ flex: 1 }}
                name='pronouns'
                tooltip={t_register('pronouns_hint')}
                required={form.pronouns.isMandatory}
                labelText={t_general('pronouns')}
                options={[
                    { value: Pronouns.She, displayText: t_profile(Pronouns.She) },
                    { value: Pronouns.He, displayText: t_profile(Pronouns.He) },
                    { value: Pronouns.They, displayText: t_profile(Pronouns.They) },
                    { value: Pronouns.None, displayText: t_profile(Pronouns.None) },
                    { value: Pronouns.Other, displayText: t_profile(Pronouns.Other) }
                ]}
                value={form.pronouns.value ?? ''}
                onChange={handleChange}
            />
            <SwitchRow>
                <SMASCHTextField
                    sx={{ flex: 1 }}
                    name='firstname'
                    required={form.firstname.isMandatory}
                    placeholder={t_general('firstname')}
                    value={form.firstname.value}
                    onChange={handleChange}
                    label={t_general('firstname')}
                />
                <SMASCHTextField
                    sx={{ flex: 1 }}
                    name='lastname'
                    required={form.lastname.isMandatory}
                    placeholder={t_general('lastname')}
                    value={form.lastname.value}
                    onChange={handleChange}
                    label={t_general('lastname')}
                />
            </SwitchRow>
            <SMASCHTextField
                name='email'
                type='email'
                required={form.email.isMandatory}
                placeholder={t_general('email')}
                value={form.email.value}
                onChange={validateEmail}
                label={t_general('email')}
                isValid={!(mandatoryDirty.emailDirty && emailHasError)}
                onBlur={() =>
                    setMandatoryDirty((prevState) => ({ ...prevState, emailDirty: true }))
                }
                helperText={
                    mandatoryDirty.emailDirty && emailHasError ? t_error('invalid_email') : ''
                }
            />

            <PasswordInput
                name='password'
                required={form.password.isMandatory}
                placeholder={t_general('password')}
                value={form.password.value}
                onChange={handlePasswordChange}
                label={t_general('password')}
                autoComplete='new-password'
                isValid={
                    !(
                        mandatoryDirty.passwordDirty &&
                        passwordHasError &&
                        form.password.value !== undefined &&
                        form.password.value.length > 0
                    )
                }
                onFocus={() => setPasswordFocusEnd(false)}
                onBlur={() => {
                    setPasswordFocusEnd(true);
                    setMandatoryDirty((prevState) => ({ ...prevState, passwordDirty: true }));
                }}
            />
            <PasswordHints
                passwordCheck={passwordCheck}
                password={form.password.value}
                focusEnd={passwordFocusEnd}
            />
        </Stack>
    );

    const renderSchoolInfoSection = () => (
        <Stack gap={2}>
            <Body1Bold>{t_general('school_title')}</Body1Bold>
            <SMASCHSelect
                name='school'
                required={form.school.isMandatory}
                placeholder={t_general('school_name')}
                value={form.school.value?.documentId ?? ''}
                onChange={onSchoolChange}
                labelText={t_general('school_name')}
                options={schools.map(({ name, documentId }) => ({
                    value: documentId,
                    displayText: name
                }))}
            />
        </Stack>
    );

    const renderRegisterForm = () => (
        <>
            <Body1>{t_register('intro_text')}</Body1>
            {renderPersonalInfoSection()}
            {renderSchoolInfoSection()}
            <MandatoryInputHint />
            <FilledButton
                label={t_general('register_now')}
                onClick={onSubmit}
                disabled={isSubmitDisabled}
            />
        </>
    );

    const renderConfirmation = () => (
        <Stack gap={2}>
            <Body1>{t_register('confirmation_text')}</Body1>
            <TextButton
                label={t_register('go_to_login_label')}
                onClick={() => navigateTo(ROUTES.Login, '?step=teacher')}
                sx={{ alignSelf: 'center' }}
            />
        </Stack>
    );

    const renderRegistrationError = () => (
        <Stack gap={2}>
            <Body1>{t_register('signup_error')}</Body1>

            <TextButton
                label={t_general('back')}
                onClick={() => setRegisterState(RegisterState.Initial)}
            />
        </Stack>
    );
    return (
        <Center>
            <SignupCardContainer elevation={3} breakpoint={breakpoint}>
                {registerState === RegisterState.Initial && renderRegisterForm()}
                {registerState === RegisterState.Registered && renderConfirmation()}
                {registerState === RegisterState.Error && renderRegistrationError()}
            </SignupCardContainer>
        </Center>
    );
};

export { SignupScreen };
