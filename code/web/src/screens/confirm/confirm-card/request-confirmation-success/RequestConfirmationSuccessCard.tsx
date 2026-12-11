import { useTheme } from '@emotion/react';
import { ROUTES } from '../../../../../constants';
import { useTranslations } from 'next-intl';
import { Column, H5, Body2, Body2Link } from '../../../../styles';

export const RequestConfirmationSuccessCard = () => {
    const theme = useTheme();
    const t = useTranslations('register_login');

    return (
        <Column gap={3} height={'100%'} overflow={'auto'}>
            <H5 component='h1' sx={{ color: theme.colors.onBackground, mt: theme.spacing(2) }}>
                {t('request_confirmation_success_subtitle')}
            </H5>
            <Body2 sx={{ color: theme.colors.onBackground }}>
                {t('confirmation_success_hint')}
            </Body2>
            <Column gap={3}>
                <Body2 color={theme.colors.onBackground}>
                    {t('resend_confirmation_text_1')}
                    <Body2Link href={ROUTES.ResendConfirmation} pl={1} withUnderline>
                        {t('login_failed_confirmation_error_2')}
                    </Body2Link>
                </Body2>
            </Column>
        </Column>
    );
};
