import { useTheme } from '@emotion/react';
import { SMASCHTextField, FilledButton } from '../../../../components';
import { Column, H5 } from '../../../../styles';
import { useTranslations } from 'next-intl';
import { useFormValidationState } from '../../../../hooks/useFormValidationState/useFormValidationState';
import { isEmail } from '../../../../utils';

type Props = {
    onResendConfirmation: (data: { email: string }) => void;
};
export const RequestConfirmationCard = ({ onResendConfirmation }: Props) => {
    const theme = useTheme();
    const t = useTranslations('register_login');
    const t_error = useTranslations('error');

    const [email, setEmail] = useFormValidationState<string>('', true, isEmail);
    const isSubmitDisabled = !email.isValid || !email.value;

    return (
        <Column gap={3} height={'100%'} overflow={'auto'}>
            <H5 component='h1' sx={{ color: theme.colors.onBackground, mt: theme.spacing(2) }}>
                {t('request_confirmation_subtitle')}
            </H5>
            <Column gap={3}>
                <SMASCHTextField
                    fullWidth
                    label={t('input_email')}
                    placeholder={t('input_email')}
                    value={email.value}
                    isValid={email.isValid}
                    onChange={({ target }) => setEmail(target.value)}
                    errorText={t_error('invalid_email')}
                />
                <FilledButton
                    fullWidth
                    label={t('login_failed_confirmation_error_2')}
                    onClick={() => onResendConfirmation({ email: email.value })}
                    disabled={isSubmitDisabled}
                />
            </Column>
        </Column>
    );
};
