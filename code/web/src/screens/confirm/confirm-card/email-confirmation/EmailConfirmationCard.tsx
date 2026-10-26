import { useTheme } from '@emotion/react';
import { useTranslations } from 'next-intl';
import { ROUTES } from '../../../../../constants';
import { FilledButton } from '../../../../components';
import { Column, H5, Body2, Body2Link } from '../../../../styles';

type Props = {
    code: string;
    email: string;
    onConfirmation: (code?: string) => void;
    showConfirmationError: boolean;
};
export const EmailConfirmationCard = ({
    code,
    email,
    onConfirmation,
    showConfirmationError
}: Props) => {
    const theme = useTheme();
    const t = useTranslations('register_login');
    const t_general = useTranslations('general');

    return (
        <Column gap={3} height={'100%'} overflow={'auto'}>
            <H5 component='h1' sx={{ color: theme.colors.onBackground, mt: theme.spacing(2) }}>
                {t('confirmation_subtitle')}
            </H5>
            {email && (
                <Body2 sx={{ color: theme.colors.onBackground }}>
                    {t('confirmation_hint', { email: email })}
                </Body2>
            )}
            {showConfirmationError && (
                <Body2 sx={{ color: theme.colors.error }}>
                    {t('confirmation_error')}
                    <Body2Link href={ROUTES.ResendConfirmation} withUnderline>
                        {t('login_failed_confirmation_error_2')}
                    </Body2Link>
                </Body2>
            )}
            <FilledButton
                fullWidth
                label={t_general('confirm')}
                onClick={() => onConfirmation(code)}
            />
        </Column>
    );
};
