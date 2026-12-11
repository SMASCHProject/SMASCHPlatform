'use client';

import { ProfilePicture } from '../profile-picture/ProfilePicture';
import { Column, Row } from '../../styles';
import { useTheme } from '../../hooks';
import { BoxProps } from '@mui/material';
import { UserInfoSubtitle, UserInfoTitle, UserPronouns } from './styles';
import { useTranslations } from 'next-intl';
import { Pronouns } from '../../types';

interface Props extends BoxProps {
    username: string;
    pronouns?: Pronouns;
    profilePictureUrl?: string;
    role?: string;
    showRoleLabel?: boolean;
    showSubtitle?: boolean;
}

const UserInfo = ({
    username,
    pronouns,
    profilePictureUrl,
    role,
    showSubtitle = true,
    ...boxProps
}: Props) => {
    const t = useTranslations('profile');
    const theme = useTheme();

    const renderSubtitle = () => {
        return showSubtitle ? (
            <UserInfoSubtitle color={theme.colors.onSurfaceSecondary}>
                {role ? role : ''}
            </UserInfoSubtitle>
        ) : null;
    };

    return (
        <Row py={1} overflow={'hidden'} {...boxProps}>
            <ProfilePicture
                imageUrl={profilePictureUrl}
                altText={`Profile Picture of ${username}`}
            />
            <Column overflow={'hidden'} ml={2}>
                <Row gap={0.5}>
                    <UserInfoTitle color={theme.colors.onSurface}>{username}</UserInfoTitle>
                    {pronouns && (
                        <UserPronouns>{` (${t(pronouns).toLocaleLowerCase()})`}</UserPronouns>
                    )}
                </Row>
                {renderSubtitle()}
            </Column>
        </Row>
    );
};

export { UserInfo };
