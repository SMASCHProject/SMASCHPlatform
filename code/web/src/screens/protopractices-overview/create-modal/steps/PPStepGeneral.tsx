'use client';
import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import React from 'react';
import { MandatoryInputHint, SMASCHSelect, SMASCHTextField } from '../../../../components/inputs';
import { H6 } from '../../../../styles';
import { ProtopracticeTemplate } from '../../../../types/ProtopracticeTemplate';
import { PPGeneralForm, StepProps } from '../types';

type Props = StepProps<PPGeneralForm> & { templates: ProtopracticeTemplate[] };

const PPStepGeneral = ({ form, updateForm, templates }: Props) => {
    const { templateId, title } = form;
    const t = useTranslations('pp');

    const handleChange = ({ target }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        updateForm(target.name, target.value);

    const hasMandatoryFields = title.isMandatory || templateId.isMandatory;

    const templateOptions = templates.map((template) => ({
        displayText: template.name,
        value: template.documentId
    }));

    return (
        <Stack gap={3}>
            <H6 component='h3'>{t('pp_step_1_title')}</H6>
            <SMASCHSelect
                name='templateId'
                required={templateId.isMandatory}
                placeholder={t('pp_type')}
                value={templateId.value ?? ''}
                onChange={handleChange}
                label={t('pp_type')}
                options={templateOptions}
            />
            <SMASCHTextField
                name='title'
                margin='normal'
                required={title.isMandatory}
                label={t('pp_title')}
                value={title.value}
                onChange={handleChange}
            />

            {hasMandatoryFields ? <MandatoryInputHint /> : null}
        </Stack>
    );
};
export default PPStepGeneral;
