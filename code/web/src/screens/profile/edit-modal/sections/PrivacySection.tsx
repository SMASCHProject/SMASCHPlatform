import { useTranslations } from 'next-intl';
import { FormControlLabel, Radio, RadioGroup, Stack } from '@mui/material';
import { useId } from 'react';
import { Intro } from '../../../../components';
import { Body1, Column, WrapContainer } from '../../../../styles';
import { PrivacyLevel } from '../../../../types';

export const PrivacySection = ({ form, updateForm }: any) => {
    const t = useTranslations('profile');
    const t_nav = useTranslations('navigation_footer');
    // Both groups offer the very same options, so without a name they are indistinguishable to a
    // screen reader. The visible text above each group is that name -- referenced rather than
    // duplicated into an aria-label, which must never override visible text (WCAG 2.5.3).
    const profileVisibilityLabelId = useId();
    const allowedToContactLabelId = useId();

    const handleChange = ({ target }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        updateForm(target.name, target.value);

    return (
        <Stack gap={3}>
            <Intro title={t_nav('privacy')} tooltip={t('privacy_hint')} />
            <WrapContainer gap={3}>
                <Column>
                    <Body1 id={profileVisibilityLabelId}>{t('privacy_profile')}</Body1>

                    <RadioGroup
                        name='profileVisibility'
                        aria-labelledby={profileVisibilityLabelId}
                        value={form.profileVisibility.value}
                        onChange={handleChange}
                        sx={{ ml: 2 }}
                    >
                        <FormControlLabel
                            value={PrivacyLevel.School}
                            label={t('privacy_setting_school')}
                            control={<Radio />}
                        />
                        <FormControlLabel
                            value={PrivacyLevel.SchoolAndTandem}
                            label={t('privacy_setting_school_and_tandem')}
                            control={<Radio />}
                        />
                        <FormControlLabel
                            value={PrivacyLevel.Everybody}
                            label={t('privacy_setting_everybody')}
                            control={<Radio />}
                        />
                        <Body1>{t('invisible_profile')}</Body1>

                        <FormControlLabel
                            value={PrivacyLevel.Nobody}
                            label={t('privacy_setting_nobody')}
                            control={<Radio />}
                        />
                    </RadioGroup>
                </Column>
                <Column>
                    <Body1 id={allowedToContactLabelId}>{t('privacy_email')}</Body1>

                    <RadioGroup
                        name='allowedToContact'
                        aria-labelledby={allowedToContactLabelId}
                        value={form.allowedToContact.value}
                        onChange={handleChange}
                        sx={{ ml: 2 }}
                    >
                        <FormControlLabel
                            value={PrivacyLevel.School}
                            label={t('privacy_setting_school')}
                            control={<Radio />}
                        />
                        <FormControlLabel
                            value={PrivacyLevel.SchoolAndTandem}
                            label={t('privacy_setting_school_and_tandem')}
                            control={<Radio />}
                        />
                        <FormControlLabel
                            value={PrivacyLevel.Everybody}
                            label={t('privacy_setting_everybody')}
                            control={<Radio />}
                        />
                        <Body1>{t('silent_mode')}</Body1>

                        <FormControlLabel
                            value={PrivacyLevel.Nobody}
                            label={t('privacy_email_setting_nobody')}
                            control={<Radio />}
                        />
                    </RadioGroup>
                </Column>
            </WrapContainer>
        </Stack>
    );
};
