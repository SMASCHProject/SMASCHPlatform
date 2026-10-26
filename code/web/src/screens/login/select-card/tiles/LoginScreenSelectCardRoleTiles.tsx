import { ROUTES } from '../../../../../constants';
import { Stack } from '@mui/material';
import { GroupIcon48, ItemContainer, LoginTypeCard, SchoolIcon48 } from '../styles';
import { useSearchParams } from 'next/navigation';
import { useBreakpoint } from '../../../../hooks';
import { isCompact } from '../../../../types';
import { useTranslations } from 'next-intl';
import { Body1Bold, Body3, LinkOverlay } from '../../../../styles';

export enum LoginType {
    Teacher = 'teacher',
    Group = 'group'
}

export const LoginScreenSelectCardTiles = () => {
    const breakpoint = useBreakpoint();
    const searchParams = useSearchParams();
    const t = useTranslations('register_login');

    const buildSelectionHref = (loginType: 'teacher' | 'group') => {
        const params = searchParams ? `?${searchParams}&step=${loginType}` : `?step=${loginType}`;

        return ROUTES.Login + params;
    };

    const renderRoleCard = (type: LoginType) => {
        const isGroup = type === LoginType.Group;
        const title = isGroup ? t('group_tile_title') : t('teacher_tile_title');
        const description = isGroup ? t('group_tile_description') : t('teacher_tile_description');
        const tileIcon = isGroup ? <GroupIcon48 /> : <SchoolIcon48 />;

        // These two tiles are the way into the application. As an onClick on the card they were
        // neither focusable nor operable by keyboard -- without a mouse this was a dead end. The
        // tile title now carries the link, which covers the tile.
        return (
            <LoginTypeCard key={type}>
                <ItemContainer>
                    <span aria-hidden>{tileIcon}</span>
                    <Body1Bold component='h2' textAlign={'center'}>
                        <LinkOverlay href={buildSelectionHref(type)}>{title}</LinkOverlay>
                    </Body1Bold>
                    <Body3 sx={{ textAlign: 'center' }}>{description}</Body3>
                </ItemContainer>
            </LoginTypeCard>
        );
    };

    return (
        <Stack gap={3} direction={isCompact(breakpoint) ? 'column' : 'row'}>
            {renderRoleCard(LoginType.Teacher)}
            {renderRoleCard(LoginType.Group)}
        </Stack>
    );
};
