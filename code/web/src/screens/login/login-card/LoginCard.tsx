import { useTheme } from '@emotion/react';
import { Divider } from '@mui/material';
import { useTranslations } from 'next-intl';
import { KeyboardEvent, useState } from 'react';
import { ROUTES } from '../../../../constants';
import { onUserForgotPassword } from '../../../api/users/updateUser';
import { FilledButton, SMASCHSnackbar, SMASCHTextField, TextButton } from '../../../components';
import { PasswordInput } from '../../../components/password-input/PasswordInput';
import { useBreakpoint, useToggle } from '../../../hooks';
import { useFormValidationState } from '../../../hooks/useFormValidationState/useFormValidationState';
import { Body2, Body3, Body3Link, Column, H5 } from '../../../styles';
import { assertUnreachable, isEmail } from '../../../utils';
import { LoginError } from '../../../utils/loginUtils';
import { LoginType } from '../select-card/tiles/LoginScreenSelectCardRoleTiles';
import { LoginCardContainer } from '../styles';

enum LoginCardContent {
    Login,
    ResetPassword,
    ResetMailSent
}

interface Props {
    type: LoginType;
    error?: LoginError;
    onLogin: (email: string, password: string) => Promise<void>;
}

export const LoginCard = ({ type, error, onLogin }: Props) => {
    const theme = useTheme();
    const breakpoint = useBreakpoint();
    const t = useTranslations('register_login');
    const t_general = useTranslations('general');
    const t_error = useTranslations('error');

    const [loginCardContent, setLoginCardContent] = useState<LoginCardContent>(
        LoginCardContent.Login
    );
    const isTeacherLogin = type === LoginType.Teacher;
    const [email, setEmail] = useFormValidationState<string>('', isTeacherLogin, isEmail);
    const [groupname, setGroupname] = useFormValidationState<string>('', !isTeacherLogin);

    const [password, setPassword] = useFormValidationState('', true);
    const [showErrorSnackbar, toggleErrorSnackbar] = useToggle();

    // The email is trimmed as it is typed: an address copied with a trailing space (from a
    // terminal, a mail, a table) would otherwise fail the email check without a visible reason.
    // Group names may contain spaces, so they are only trimmed on login.
    const login = () =>
        onLogin(isTeacherLogin ? email.value : groupname.value.trim(), password.value);

    const onResetPassword = () => {
        onUserForgotPassword(email.value)
            .then(() => {
                setLoginCardContent(LoginCardContent.ResetMailSent);
            })
            .catch(() => toggleErrorSnackbar(true));
    };

    const canLogin = (isTeacherLogin ? email.isValid : groupname.isValid) && password.isValid;

    const handleInputKeyUp = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter') {
            if (loginCardContent === LoginCardContent.ResetPassword && email.isValid)
                onResetPassword();
            else if (canLogin) login();
        }
    };

    const renderLoginError = (error: LoginError) => {
        switch (error) {
            case LoginError.Credentials:
                return (
                    <Body3 color={theme.colors.error}>{t('login_failed_credentials_error')}</Body3>
                );
            case LoginError.Unconfirmed:
                return (
                    <Body3 color={theme.colors.error}>
                        {t('login_failed_confirmation_error_1')}
                        <Body3Link href={ROUTES.ResendConfirmation} withUnderline>
                            {t('login_failed_confirmation_error_2')}
                        </Body3Link>
                    </Body3>
                );
            case LoginError.Unavailable:
                return (
                    <Body3 color={theme.colors.error}>{t('login_failed_unavailable_error')}</Body3>
                );
            case LoginError.Unknown:
                return <Body3 color={theme.colors.error}>{t('login_failed_unknown_error')}</Body3>;
            default:
                assertUnreachable(error);
        }
    };

    const renderFirstInput = () => {
        switch (type) {
            case LoginType.Teacher:
                return (
                    <SMASCHTextField
                        label={t('input_email')}
                        placeholder={t('input_email')}
                        value={email.value}
                        isValid={email.isValid}
                        onChange={({ target }) => setEmail(target.value.trim())}
                        onKeyUp={handleInputKeyUp}
                        autoComplete='username'
                        errorText={t_error('invalid_email')}
                    />
                );
            case LoginType.Group:
                return (
                    <SMASCHTextField
                        label={t('input_group_name')}
                        placeholder={t('input_group_name')}
                        value={groupname.value}
                        onChange={({ target }) => setGroupname(target.value)}
                        onKeyUp={handleInputKeyUp}
                        autoComplete='username'
                    />
                );
        }
    };

    const renderLoginContent = () => {
        if (loginCardContent === LoginCardContent.Login)
            return (
                <Column gap={3} height={'100%'} overflow={'auto'}>
                    <Column>
                        <H5
                            component='h1'
                            sx={{ color: theme.colors.onBackground, mt: theme.spacing(2) }}
                        >
                            {t('login')}
                        </H5>
                    </Column>
                    {error && renderLoginError(error)}
                    {renderFirstInput()}
                    <PasswordInput
                        label={t_general('password')}
                        placeholder={t_general('password')}
                        value={password.value}
                        onChange={({ target }) => setPassword(target.value)}
                        onKeyUp={handleInputKeyUp}
                        autoComplete='current-password'
                    />
                    <FilledButton label={t('login')} disabled={!canLogin} onClick={login} />

                    {isTeacherLogin ? (
                        <TextButton
                            label={t_general('forgot_password')}
                            onClick={() => setLoginCardContent(LoginCardContent.ResetPassword)}
                            style={{ width: 'fit-content', alignSelf: 'center' }}
                        />
                    ) : (
                        <Body2 textAlign={'center'} color='black'>
                            {t('forgot_pw_group')}
                        </Body2>
                    )}
                </Column>
            );
        else return null;
    };

    const renderResetPasswordContent = () => {
        if (loginCardContent === LoginCardContent.ResetPassword)
            return (
                <Column gap={3} height={'100%'} overflow={'auto'}>
                    <H5 component='h1' mt={2} sx={{ color: theme.colors.onBackground }}>
                        {t_general('forgot_password')}
                    </H5>
                    <Body2>{t('forgot_pw_text')}</Body2>
                    <SMASCHTextField
                        label={t('input_email')}
                        placeholder={t('input_email')}
                        value={email.value}
                        isValid={email.isValid}
                        onChange={({ target }) => setEmail(target.value.trim())}
                        onKeyUp={handleInputKeyUp}
                        autoComplete='email'
                        errorText={t_error('invalid_email')}
                    />
                    <FilledButton
                        label={t('reset_pw')}
                        disabled={!email.isValid}
                        onClick={onResetPassword}
                    />

                    <Divider sx={{ mx: theme.spacing(2) }} />
                    <TextButton
                        label={t('back_to_login')}
                        onClick={() => setLoginCardContent(LoginCardContent.Login)}
                        style={{ width: 'fit-content', alignSelf: 'center' }}
                    />
                </Column>
            );
        else return null;
    };

    const renderPasswordResetSent = () => {
        if (loginCardContent === LoginCardContent.ResetMailSent)
            return (
                <Column gap={3} height={'100%'} overflow={'auto'}>
                    <H5 component='h1' mt={2} sx={{ color: theme.colors.onBackground }}>
                        {t('check_mails')}
                    </H5>
                    <Body2>{t('check_mails_text', { email: email.value })}</Body2>
                    <TextButton
                        label={t('back_to_login')}
                        onClick={() => setLoginCardContent(LoginCardContent.Login)}
                        style={{ width: 'fit-content', alignSelf: 'center' }}
                    />
                </Column>
            );
        else return null;
    };

    return (
        <>
            <LoginCardContainer elevation={3} breakpoint={breakpoint}>
                {renderLoginContent()}
                {renderResetPasswordContent()}
                {renderPasswordResetSent()}
            </LoginCardContainer>
            {showErrorSnackbar && (
                <SMASCHSnackbar
                    isOpen={showErrorSnackbar}
                    toggleIsOpen={toggleErrorSnackbar}
                    message={t('pw_reset_error')}
                />
            )}
        </>
    );
};
