import { signIn } from 'next-auth/react';
import { LoginCard } from './login-card/LoginCard';
import { useRouter, useSearchParams } from 'next/navigation';
import { ROUTES } from '../../../constants';
import { useState } from 'react';
import { SMASCHSnackbar } from '../../components';
import { LoginError } from '../../utils/loginUtils';
import { toSafeRedirect } from '../../utils/redirect';
import { Center } from '../../styles';
import { useTranslations } from 'next-intl';
import { LoginScreenSelectCard } from './select-card/LoginScreenSelectCard';
import { LoginType } from './select-card/tiles/LoginScreenSelectCardRoleTiles';

export const LoginScreen = () => {
    const [loginError, setLoginError] = useState<LoginError | undefined>();
    const router = useRouter();
    const searchParams = useSearchParams();
    const t = useTranslations('register_login');
    /*
    The hint after a confirmed email is a function of the URL parameter -- only its dismissal is
    state. Copying both into state from an effect meant the screen rendered once without it.
    */
    const emailWasConfirmed = searchParams.get('confirmed') === 'true';
    const [snackbarDismissed, setSnackbarDismissed] = useState(false);

    const showTeacherLogin = searchParams.get('step') === 'teacher';
    const showGroupLogin = searchParams.get('step') === 'group';

    const onEmailLogin = async (email: string, password: string) => {
        // reset an existing error before executing the login so that we have a visual feedback for new errors
        setLoginError(undefined);
        const res = await signIn('email-login', {
            redirect: false,
            email,
            password
        });

        if (!res || res.error) {
            if (res?.code === LoginError.Credentials) {
                setLoginError(LoginError.Credentials);
            } else if (res?.code === LoginError.Unconfirmed) {
                setLoginError(LoginError.Unconfirmed);
            } else {
                setLoginError(LoginError.Unknown);
            }
        } else {
            router.replace(
                toSafeRedirect(searchParams.get('from'), ROUTES.Dashboard, window.location.origin)
            );
        }
    };

    const onUserNameLogin = async (username: string, password: string) => {
        // reset an existing error before executing the login so that we have a visual feedback for new errors
        setLoginError(undefined);
        const res = await signIn('username-login', {
            redirect: false,
            username,
            password
        });

        if (!res || res.error) {
            if (res?.code === LoginError.Credentials) {
                setLoginError(LoginError.Credentials);
            } else if (res?.code === LoginError.Unconfirmed) {
                setLoginError(LoginError.Unconfirmed);
            } else {
                setLoginError(LoginError.Unknown);
            }
        } else {
            router.replace(
                toSafeRedirect(
                    searchParams.get('from'),
                    ROUTES.Protopractices,
                    window.location.origin
                )
            );
        }
    };

    const renderLoginContent = () => {
        if (showTeacherLogin) {
            return <LoginCard type={LoginType.Teacher} error={loginError} onLogin={onEmailLogin} />;
        } else if (showGroupLogin) {
            return (
                <LoginCard type={LoginType.Group} error={loginError} onLogin={onUserNameLogin} />
            );
        } else return <LoginScreenSelectCard />;
    };

    return (
        <Center>
            {renderLoginContent()}
            <SMASCHSnackbar
                isOpen={emailWasConfirmed && !snackbarDismissed}
                toggleIsOpen={() => setSnackbarDismissed(true)}
                message={t('login_confirmed_hint')}
            />
        </Center>
    );
};
