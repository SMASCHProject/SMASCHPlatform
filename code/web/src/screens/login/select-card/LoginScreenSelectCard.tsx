import { Divider, Stack } from '@mui/material';
import { Body1, Body2, Column, H5 } from '../../../styles';
import { LoginCardContainer } from '../styles';
import { useBreakpoint, useTheme } from '../../../hooks';
import { TextButton } from '../../../components';
import { ROUTES } from '../../../../constants';
import { LoginScreenSelectCardTiles } from './tiles/LoginScreenSelectCardRoleTiles';
import { useTranslations } from 'next-intl';
import { getBreakpointValue } from '../../../types';

export const LoginScreenSelectCard = () => {
    const { colors } = useTheme();
    const breakpoint = useBreakpoint();
    const t = useTranslations('register_login');

    return (
        <LoginCardContainer elevation={3} breakpoint={breakpoint}>
            <Column gap={getBreakpointValue(breakpoint, 3, 3, 4)} height={'100%'} overflow={'auto'}>
                <Stack gap={2}>
                    <H5 component='h1' mt={2} sx={{ color: colors.onBackground }}>
                        {t('select_card_title')}
                    </H5>
                    <Body1 sx={{ color: colors.onBackground }} whiteSpace={'pre-line'}>
                        {t('select_card_text')}
                    </Body1>
                </Stack>
                <LoginScreenSelectCardTiles />
                <Divider />
                <Column>
                    <Body2 textAlign={'center'} color={colors.onBackground}>
                        {t('select_card_hint')}
                    </Body2>
                    <TextButton
                        label={t('select_card_contact_button_label')}
                        href={ROUTES.Service}
                        themeColor={colors.primary}
                        sx={{
                            width: 'fit-content',
                            alignSelf: 'center'
                        }}
                    />
                </Column>
            </Column>
        </LoginCardContainer>
    );
};
