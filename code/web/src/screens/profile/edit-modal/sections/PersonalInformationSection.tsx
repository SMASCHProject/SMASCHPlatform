import { useTheme } from '@emotion/react';
import { Intro } from '../../../../components/intro/Intro';
import { useTranslations } from 'next-intl';
import { Column, Row, H6 } from '../../../../styles';
import { Stack } from '@mui/material';
import { SMASCHSelect, SMASCHTextField } from '../../../../components';
import { Admin, Pronouns } from '../../../../types/User';
import { ProfileImageWithUpload } from '../../profile-picture-with-upload/ProfilePictureWithUpload';
import { ProfileForm } from '../types';
import { SchoolMember } from '../../../../types';

interface Props {
    user: SchoolMember | Admin;
    form: ProfileForm;
    updateForm: (key: string, value: unknown) => void;
    toggleSnackbar?: (value?: boolean | undefined) => void;
}

export const PersonalInformationSection = ({ user, form, updateForm, toggleSnackbar }: Props) => {
    const t_profile = useTranslations('profile');
    const t = useTranslations('general');
    const t_register = useTranslations('register_login');
    const theme = useTheme();

    // mapping pronouns enum to objects
    const pronounsOptions = Object.keys(Pronouns).map((key) => ({
        value: Pronouns[key as keyof typeof Pronouns],
        displayText: t_profile(Pronouns[key as keyof typeof Pronouns])
    }));

    const handleChange = ({ target }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        updateForm(target.name, target.value);

    return (
        <Stack gap={3}>
            <Stack gap={theme.spacing(3)}>
                <H6 component='h3'>{t('personal_info')}</H6>
                <Column gap={theme.spacing(3)}>
                    <Row width={'100%'} gap={theme.spacing(3)}>
                        <SMASCHTextField
                            name='firstname'
                            required={form.firstname.isMandatory}
                            fullWidth
                            label={t('firstname')}
                            value={form.firstname.value}
                            onChange={handleChange}
                        />
                        <SMASCHTextField
                            name='lastname'
                            required={form.lastname.isMandatory}
                            fullWidth
                            label={t('lastname')}
                            value={form.lastname.value}
                            onChange={handleChange}
                        />
                    </Row>
                    <Row width={'100%'} gap={theme.spacing(3)}>
                        <SMASCHSelect
                            name='pronouns'
                            fullWidth
                            labelText={t('pronouns')}
                            options={pronounsOptions}
                            value={form.pronouns.value ?? ''}
                            onChange={handleChange}
                            tooltip={t_register('pronouns_hint')}
                            required={form.pronouns.isMandatory}
                        />
                        <SMASCHTextField
                            name='function'
                            fullWidth
                            labelText={t_profile('function')}
                            value={form.function.value ?? ''}
                            onChange={handleChange}
                            tooltip={t_profile('job_placeholder')}
                        />
                    </Row>
                </Column>
            </Stack>
            <Stack gap={theme.spacing(3)}>
                <Stack gap={1}>
                    <Intro
                        title={t('profile_picture')}
                        tooltip={t_profile('profile_picture_hint')}
                        description={t_profile('profile_picture_description')}
                    />
                </Stack>
                {user && (
                    <ProfileImageWithUpload
                        userId={user.id}
                        picture={user.profilePicture}
                        toggleSnackbar={toggleSnackbar}
                    />
                )}
            </Stack>
        </Stack>
    );
};
