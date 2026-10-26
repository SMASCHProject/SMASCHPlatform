'use client';
import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { KeyboardEvent, useState } from 'react';
import { ROUTES } from '../../../constants';
import { resetUserPassword } from '../../api/users/updateUser';
import { logout } from '../../auth/logout';
import { FilledButton, SMASCHSnackbar, TextButton } from '../../components';
import { PasswordHints } from '../../components/password-input/PasswordHint';
import { PasswordInput } from '../../components/password-input/PasswordInput';
import { useBreakpoint, useTheme, useToggle, useUserId } from '../../hooks';
import { useFormValidationState } from '../../hooks/useFormValidationState/useFormValidationState';
import { useNavigateTo } from '../../hooks/useNavigateTo';
import { Body2, Column, H5, Row } from '../../styles';
import { checkPassword, PasswordCheck } from '../../utils/regex';
import { ResetPasswordCard } from './styles';

const ResetPasswordScreen = () => {
    const t = useTranslations('register_login');
    const t_general = useTranslations('general');
    const theme = useTheme();
    const breakpoint = useBreakpoint();
    const navigateTo = useNavigateTo();
    const userId = useUserId();
    const searchParams = useSearchParams();
    const resetCode = searchParams.get('code');

    // NextAuth can only logout on client side, that's why we need to do it here
    if (userId) logout();

    const [password, setPassword] = useFormValidationState('', true);
    const [passwordFocusEnd, togglePasswordFocusEnd] = useToggle();
    const [passwordHasError, setPasswordHasError] = useToggle();
    const [passwordCheck, setPasswordCheck] = useState<PasswordCheck>({
        length: false,
        capitalAndLowerCase: false,
        number: false,
        sign: false
    });

    const [passwordChanged, togglePasswordChanged] = useToggle();
    const [showErrorSnackbar, toggleErrorSnackbar] = useToggle();

    const canResetPassword = password.isValid && !passwordHasError;

    const onResetPassword = () => {
        if (resetCode && canResetPassword)
            resetUserPassword(resetCode, password.value)
                .then(({ ok }) => {
                    // The action reports failures as `ok: false` rather than throwing -- an
                    // invalid or used reset code used to show the success screen.
                    if (ok) togglePasswordChanged();
                    else toggleErrorSnackbar();
                })
                .catch(() => toggleErrorSnackbar());
        else toggleErrorSnackbar();
    };

    const handlePasswordChange = ({
        target
    }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const newPassword = target.value;
        setPassword(newPassword);
        if (newPassword && newPassword.length > 0) {
            const updatedPasswordCheck = checkPassword(newPassword);
            const hasError = Object.values(updatedPasswordCheck).some((value) => value === false);
            setPasswordHasError(hasError);
            setPasswordCheck(updatedPasswordCheck);
        }
    };

    const handleInputKeyUp = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter' && canResetPassword) onResetPassword();
    };

    const goToLogin = () => navigateTo(ROUTES.Login, '?step=teacher');

    const renderPasswordReset = () => (
        <Column gap={3} height={'100%'} overflow={'auto'}>
            <H5 component='h1' sx={{ color: theme.colors.onBackground, mt: theme.spacing(2) }}>
                {t('new_pw')}
            </H5>
            <Body2>{t('new_pw_text')}</Body2>
            <PasswordInput
                name='password'
                required={password.isMandatory}
                placeholder={t('new_pw')}
                value={password.value}
                onChange={handlePasswordChange}
                label={t('new_pw')}
                autoComplete='new-password'
                isValid={
                    !(passwordHasError && password.value !== undefined && password.value.length > 0)
                }
                onFocus={() => togglePasswordFocusEnd(false)}
                onBlur={() => togglePasswordFocusEnd(true)}
                onKeyUp={handleInputKeyUp}
            />
            <PasswordHints
                passwordCheck={passwordCheck}
                password={password.value}
                focusEnd={passwordFocusEnd}
            />
            <Row stretch>
                <TextButton label={t_general('cancel')} onClick={goToLogin} sx={{ width: '50%' }} />
                <FilledButton
                    fullWidth
                    label={t_general('apply')}
                    disabled={!canResetPassword}
                    onClick={onResetPassword}
                    sx={{ width: '50%' }}
                />
            </Row>
        </Column>
    );

    const renderPasswordChanged = () => (
        <Column gap={3} height={'100%'} overflow={'auto'}>
            <H5 component='h1' sx={{ color: theme.colors.onBackground, mt: theme.spacing(2) }}>
                {t_general('password_set')}
            </H5>
            <Body2>{t_general('password_set_text')}</Body2>

            <TextButton label={t('back_to_login')} onClick={goToLogin} />
        </Column>
    );

    return (
        <Stack width={'100%'} alignItems={'center'}>
            <ResetPasswordCard elevation={3} breakpoint={breakpoint}>
                {passwordChanged ? renderPasswordChanged() : renderPasswordReset()}
            </ResetPasswordCard>

            {showErrorSnackbar && (
                <SMASCHSnackbar
                    isOpen={showErrorSnackbar}
                    toggleIsOpen={toggleErrorSnackbar}
                    message={t('pw_reset_error')}
                />
            )}
        </Stack>
    );
};

export { ResetPasswordScreen };
