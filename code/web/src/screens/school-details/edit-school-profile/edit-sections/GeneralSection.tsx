import { Box, FormControlLabel, Radio, RadioGroup, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { fetchLanguages } from '../../../../api/languages/fetchLanguages';
import { Intro, SMASCHSelect, SMASCHTextField } from '../../../../components';
import { SMASCHAutocomplete } from '../../../../components/inputs';
import { useInitialize, useLocale } from '../../../../hooks';
import { Body1, Column, H6, Row } from '../../../../styles';
import { PrivacyLevel } from '../../../../types';
import { Language } from '../../../../types/Language';
import { PupilCount } from '../../../../types/School';
import { mapPupilCountToLabel } from '../../../../utils';
import { Form } from '../../types';

type Props = {
    form: Form;
    updateForm: (key: string, value: unknown) => void;
};

export const GeneralSection = ({ form, updateForm }: Props) => {
    const t = useTranslations('general');
    const t_school = useTranslations('schools');
    const t_profile = useTranslations('profile');
    const [allLanguages, setAllLanguages] = useState<Language[]>([]);
    const { locale } = useLocale();

    useInitialize(() => {
        fetchLanguages(locale).then(({ languages }) => setAllLanguages(languages));
    });

    const pupilCountOptions = Object.values(PupilCount);
    // The radio group carries no name of its own; the visible hint above it is the name. Referenced
    // instead of copied into an aria-label, which must never override visible text (WCAG 2.5.3).
    const profileVisibilityLabelId = useId();

    const handleChange = ({ target }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        updateForm(target.name, target.value);

    return (
        <Stack gap={3}>
            <Stack gap={3}>
                <H6 component='h3'>{t_school('school_keyfact_1')}</H6>
                <Row gap={3}>
                    <SMASCHSelect
                        name='pupilCount'
                        required={form.pupilCount.isMandatory}
                        label={t_school('pupil_count_empty')}
                        value={form.pupilCount.value}
                        options={pupilCountOptions.map((pupilCount) => ({
                            value: pupilCount,
                            displayText: mapPupilCountToLabel(pupilCount)
                        }))}
                        onChange={handleChange}
                        sx={{ width: '50%' }}
                    />
                    <Box sx={{ width: '50%' }}></Box>
                </Row>
                <Row gap={3} sx={{ width: '100%' }}>
                    <SMASCHSelect
                        name='pupilMinAge'
                        required={form.pupilMinAge.isMandatory}
                        label={t_school('age_range_empty')}
                        value={form.pupilMinAge.value}
                        options={Array.from({ length: 20 }, (_, i) => ({
                            value: i + 1,
                            displayText: (i + 1).toString()
                        }))}
                        onChange={handleChange}
                        sx={{ width: '50%' }}
                    />
                    <SMASCHSelect
                        name='pupilMaxAge'
                        required={form.pupilMaxAge.isMandatory}
                        label={t_school('age_range_empty')}
                        value={form.pupilMaxAge.value}
                        options={Array.from({ length: 21 }, (_, i) => ({
                            value: i + 1,
                            displayText: (i + 1).toString()
                        }))}
                        onChange={handleChange}
                        sx={{ width: '50%' }}
                    />
                </Row>
                <H6 component='h3'>{t_school('school_link')}</H6>
                <SMASCHTextField
                    name='website'
                    label={t_school('school_webpage')}
                    value={form.website.value}
                    onChange={handleChange}
                />
                <Intro
                    title={t('languages')}
                    tooltip={t_school('school_languages_tooltip')}
                    description={t_school('school_languages_info')}
                />
                <SMASCHAutocomplete
                    ariaLabel='languages-input'
                    name='spokenLanguages'
                    options={allLanguages}
                    value={form.spokenLanguages.value as Language[]}
                    onChange={updateForm}
                    label={t('languages')}
                    getOptionId={(option: Language) => option.documentId}
                    getOptionLabel={(o) => o.name}
                />
                <Intro
                    title={t_school('school_privacy_title')}
                    tooltip={t_school('school_privacy_tooltip')}
                />
                <Column>
                    <Body1 id={profileVisibilityLabelId}>{t_school('privacy_hint_info')}</Body1>
                    <RadioGroup
                        name='profileVisibility'
                        aria-labelledby={profileVisibilityLabelId}
                        value={form.profileVisibility.value}
                        onChange={handleChange}
                        sx={{ ml: 2 }}
                    >
                        <FormControlLabel
                            value={PrivacyLevel.School}
                            label={t_profile('privacy_setting_school')}
                            control={<Radio />}
                        />
                        <FormControlLabel
                            value={PrivacyLevel.SchoolAndTandem}
                            label={t_profile('privacy_setting_school_and_tandem')}
                            control={<Radio />}
                        />
                        <FormControlLabel
                            value={PrivacyLevel.Everybody}
                            label={t_profile('privacy_setting_everybody')}
                            control={<Radio />}
                        />
                    </RadioGroup>
                </Column>
            </Stack>
        </Stack>
    );
};
