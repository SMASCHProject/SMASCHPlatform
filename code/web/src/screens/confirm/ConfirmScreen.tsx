import { ConfirmCard } from './confirm-card/ConfirmCard';
import { SMASCHSnackbar } from '../../components';
import { useToggle } from '../../hooks';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { sendConfirmationEmail } from '../../api/email/sendConfirmationEmail';
import { useRouter } from 'next/navigation';
import { confirmEmailAddress } from '../../api/email/confirmEmailAddress';
import { ROUTES } from '../../../constants';
import { Stack } from '@mui/material';

export const ConfirmScreen = () => {
    const t = useTranslations('register_login');
    const router = useRouter();

    const [open, toggleOpen] = useToggle();
    const [snackbarText, setSnackbarText] = useState('');
    const [showConfirmationError, toggleConfirmationError] = useToggle();

    const onResendConfirmation = async (data: { email: string }) => {
        if (!data.email) {
            setSnackbarText(t('resend_confirmation_error'));
            toggleOpen();
            return;
        }

        const res = await sendConfirmationEmail(data);

        if (!res || res.error) {
            setSnackbarText(t('resend_confirmation_error'));
            toggleOpen();
        } else {
            setSnackbarText(t('resend_confirmation_success'));
            toggleOpen();
            router.push(ROUTES.ConfirmationSent);
        }
    };

    const onConfirmation = async (code?: string) => {
        if (!code) {
            toggleConfirmationError();
            return;
        }

        const res = await confirmEmailAddress(code);
        if (res.success) {
            router.push(ROUTES.Login + '?step=teacher&confirmed=true');
        } else {
            toggleConfirmationError();
        }
    };

    return (
        <Stack width={'100%'} alignItems={'center'}>
            <ConfirmCard
                onResendConfirmation={onResendConfirmation}
                onConfirmation={onConfirmation}
                showConfirmationError={showConfirmationError}
            />
            <SMASCHSnackbar toggleIsOpen={toggleOpen} isOpen={open} message={snackbarText} />
        </Stack>
    );
};
