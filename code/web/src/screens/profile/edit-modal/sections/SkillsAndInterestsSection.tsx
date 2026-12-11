import { useTheme } from '@emotion/react';
import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { missingSubjectLink } from '../../../../../constants';
import { fetchLanguages } from '../../../../api/languages/fetchLanguages';
import { fetchSubjects } from '../../../../api/subjects/fetchSubjects';
import { Intro, SMASCHTextField } from '../../../../components';
import { SMASCHAutocomplete } from '../../../../components/inputs';
import { useInitialize, useLocale } from '../../../../hooks';
import { Body1, Body1Link } from '../../../../styles';
import { Language } from '../../../../types/Language';
import { Subject } from '../../../../types/Subject';
import { getLocalizedName } from '../../../../utils';

export const SkillsAndInterestsSection = ({ form, updateForm }: any) => {
    const t = useTranslations('profile');
    const t_general = useTranslations('general');
    const theme = useTheme();
    const { locale: currentLocale } = useLocale();

    const [allLanguages, setAllLanguages] = useState<Language[]>([]);
    const [allSubjects, setAllSubjects] = useState<Subject[]>([]);

    useInitialize(() => {
        fetchLanguages().then(({ languages }) => setAllLanguages(languages));
        fetchSubjects().then(({ subjects }) => setAllSubjects(subjects));
    });

    const handleChange = ({ target }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        updateForm(target.name, target.value);

    const getLocalizedOptionLabel = (option: Subject | Language) =>
        getLocalizedName(option, currentLocale);

    return (
        <Stack gap={3}>
            <Intro title={t_general('languages')} tooltip={t('languages_placeholder')} />
            <SMASCHAutocomplete
                ariaLabel='languages-input'
                name='languages'
                options={allLanguages}
                value={form.languages.value}
                onChange={updateForm}
                label={t_general('languages')}
                getOptionId={(option: Language) => option.documentId}
                getOptionLabel={getLocalizedOptionLabel}
            />
            <Intro title={t('subjects')} tooltip={t('subjects_placeholder')} />

            <SMASCHAutocomplete
                ariaLabel='subjects-input'
                name='subjects'
                options={allSubjects}
                value={form.subjects.value}
                onChange={updateForm}
                label={t('subjects')}
                getOptionId={(option: Subject) => option.documentId}
                getOptionLabel={getLocalizedOptionLabel}
            />
            <Body1 color={theme.colors.onSurfaceSecondary}>
                {t('subjects_suggestion_text1')}
                <Body1Link href={missingSubjectLink}>{t('subjects_suggestion_text2')}</Body1Link>
                {t('subjects_suggestion_text3')}
            </Body1>

            <Intro
                title={t('informal_role')}
                tooltip={t('informal_role_hint')}
                description={t('informal_role_placeholder')}
            />
            <SMASCHTextField
                name='additionalRole'
                value={form.additionalRole.value ?? ''}
                label={t('role')}
                onChange={handleChange}
            />
            <Intro
                title={t('interests')}
                tooltip={t('interests_hint')}
                description={t('interests_placeholder')}
            />
            <SMASCHTextField
                name='interests'
                value={form.interests.value ?? ''}
                label={t('interests')}
                onChange={handleChange}
                allowedCharacters={400}
            />
        </Stack>
    );
};
