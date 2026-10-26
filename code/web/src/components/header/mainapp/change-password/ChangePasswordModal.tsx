'use client';
import { Stack } from '@mui/material';
import { produce } from 'immer';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { ModalDialog } from '../../..';
import { changeUserPassword } from '../../../../api/users/updateUser';
import { useTheme, useToggle } from '../../../../hooks';
import { getLogger } from '../../../../logger/logger';
import { Body1, Body2, Column, LabelSmall } from '../../../../styles';
import { Form, FormInput } from '../../../../types';
import { isObjectEmpty } from '../../../../utils';
import { checkPassword, PasswordCheck } from '../../../../utils/regex';
import { PasswordHints } from '../../../password-input/PasswordHint';
import { PasswordInput } from '../../../password-input/PasswordInput';

const logger = getLogger('changePassword');

enum PasswordChangeError {
    WrongPassword = 'wrong_pw',
    SamePassword = 'same_pw',
    DifferentNewPasswords = 'no_match',
    Other = 'other'
}

interface ChangePasswordForm extends Form {
    oldPassword: FormInput<string>;
    newPassword: FormInput<string>;
    newPasswordAgain: FormInput<string>;
}

type Props = {
    isOpen: boolean;
    close: () => void;
};

const ChangePasswordModal = ({ isOpen, close }: Props) => {
    const t = useTranslations('general');
    const { colors } = useTheme();
    // PasswordInput manages the visibility of the password fields itself.
    const [newPasswordFocusEnd, toggleNewPasswordFocusEnd] = useToggle();
    const [passwordCheck, setPasswordCheck] = useState<PasswordCheck>({
        length: false,
        capitalAndLowerCase: false,
        number: false,
        sign: false
    });

    const [passwordChanged, togglePasswordChanged] = useToggle();
    const [error, setError] = useState<PasswordChangeError>();

    const initialForm = {
        oldPassword: { value: '', isMandatory: true },
        newPassword: { value: '', isMandatory: true },
        newPasswordAgain: { value: '', isMandatory: true }
    };

    const [form, updateForm] = useState<ChangePasswordForm>(initialForm);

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
                    return;
                }
                draft[input].hasError = hasError;
            })
        );

    const formHasError = (form: ChangePasswordForm) => {
        return !!Object.keys(form).find((inputName) => {
            const { isMandatory, hasError, value } = form[inputName];
            const mandatoryValueMissing = isMandatory && isObjectEmpty(value);
            return hasError || mandatoryValueMissing;
        });
    };

    const isSubmitDisabled = useMemo(() => formHasError(form), [form]);

    const checkNewPwMatch = () => {
        if (form.newPassword.value !== form.newPasswordAgain.value) {
            updateErrorState('newPasswordAgain', true);
        }
    };

    const onChangePassword = () => {
        if (form.oldPassword.value && form.newPassword.value && form.newPasswordAgain.value)
            changeUserPassword(
                form.oldPassword.value,
                form.newPassword.value,
                form.newPasswordAgain.value
            )
                .then(({ error }) => {
                    if (error) {
                        if (error === PasswordChangeError.WrongPassword) {
                            setError(PasswordChangeError.WrongPassword);
                            updateErrorState('oldPassword', true);
                        } else if (error === PasswordChangeError.SamePassword) {
                            setError(PasswordChangeError.SamePassword);
                            updateErrorState('newPassword', true);
                            updateErrorState('newPasswordAgain', true);
                        } else if (error === PasswordChangeError.DifferentNewPasswords) {
                            setError(PasswordChangeError.DifferentNewPasswords);
                            updateErrorState('newPasswordAgain', true);
                        } else setError(PasswordChangeError.Other);
                    } else togglePasswordChanged();
                })
                .catch(() => setError(PasswordChangeError.Other));
        else setError(PasswordChangeError.Other);
    };

    const handlePasswordChange = ({
        target
    }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const newPassword = target.value;
        const isNewPassword = target.name === 'newPassword';
        updateFormValue(target.name, newPassword);
        setError(undefined);

        if (isNewPassword && newPassword && newPassword.length > 0) {
            const updatedPasswordCheck = checkPassword(newPassword);
            const hasError = Object.values(updatedPasswordCheck).some((value) => value === false);
            updateErrorState(target.name, hasError);
            setPasswordCheck(updatedPasswordCheck);
        } else {
            updateErrorState(target.name, false);
        }
    };

    const onClose = () => {
        close();
        updateForm(initialForm);
    };
    const onFinishPwChange = () => {
        onClose();
        togglePasswordChanged();
    };

    const renderPasswordReset = () => (
        <Column gap={3} height={'100%'} overflow={'auto'} pt={3} pb={4}>
            <PasswordInput
                name='oldPassword'
                required={form.oldPassword.isMandatory}
                placeholder={t('current_pw')}
                value={form.oldPassword.value}
                onChange={handlePasswordChange}
                label={t('current_pw')}
                autoComplete='current-password'
                isValid={!form.oldPassword.hasError}
                errorText={t('wrong_pw_error')}
            />
            <Body1>{t('new_pw')}</Body1>
            <PasswordInput
                name='newPassword'
                required={form.newPassword.isMandatory}
                placeholder={t('new_pw')}
                value={form.newPassword.value}
                onChange={handlePasswordChange}
                label={t('new_pw')}
                autoComplete='new-password'
                isValid={!form.newPassword.hasError}
                onFocus={() => toggleNewPasswordFocusEnd(false)}
                onBlur={() => toggleNewPasswordFocusEnd(true)}
                errorText={
                    error === PasswordChangeError.SamePassword ? t('same_pw_error') : undefined
                }
            />
            <PasswordInput
                name='newPasswordAgain'
                required={form.newPasswordAgain.isMandatory}
                placeholder={t('new_pw_again')}
                value={form.newPasswordAgain.value}
                onChange={handlePasswordChange}
                label={t('new_pw_again')}
                autoComplete='new-password'
                isValid={form.newPassword.value === form.newPasswordAgain.value}
                onBlur={() => checkNewPwMatch()}
                errorText={
                    error === PasswordChangeError.DifferentNewPasswords
                        ? t('different_new_pw_error')
                        : undefined
                }
            />
            <PasswordHints
                passwordCheck={passwordCheck}
                password={form.newPassword.value}
                focusEnd={newPasswordFocusEnd}
            />
            {error === PasswordChangeError.Other && (
                <LabelSmall sx={{ color: colors.error }}>{t('change_pw_error')}</LabelSmall>
            )}
        </Column>
    );

    const renderPasswordChanged = () => (
        <Stack my={3}>
            <Body2>{t('password_set_text')}</Body2>
        </Stack>
    );

    return (
        <>
            <ModalDialog
                title={passwordChanged ? t('password_set') : t('change_pw')}
                onClose={onClose}
                onSubmit={passwordChanged ? onFinishPwChange : onChangePassword}
                open={isOpen}
                modalContentStyle={{
                    width: 640,
                    maxWidth: 'calc(100% - 112px)'
                }}
                isSubmitDisabled={isSubmitDisabled}
                submitText={passwordChanged ? undefined : t('change_pw')}
            >
                {passwordChanged ? renderPasswordChanged() : renderPasswordReset()}
            </ModalDialog>
        </>
    );
};

export { ChangePasswordModal };
