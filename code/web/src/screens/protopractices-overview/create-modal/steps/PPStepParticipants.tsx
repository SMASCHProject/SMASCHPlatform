'use client';
import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import React, { useMemo, useState } from 'react';
import { fetchSchool } from '../../../../api/schools/fetchSchools';
import {
    MandatoryInputHint,
    SMASCHAutocomplete,
    SMASCHSelect
} from '../../../../components/inputs';
import { useInitialize, useTheme } from '../../../../hooks';
import { Body1, H6, LabelSmall } from '../../../../styles';
import { NestedSchoolMember } from '../../../../types';
import { School } from '../../../../types/School';
import { isPupilAccount } from '../../../../utils';
import { PPParticipantsForm, StepProps } from '../types';

const PPStepParticipants = ({ form, updateForm }: StepProps<PPParticipantsForm>) => {
    const { school1, school2, members1, members2 } = form;
    const t = useTranslations('pp');
    const { colors } = useTheme();

    const [schoolMemberOptions, setSchoolMemberOptions] = useState<NestedSchoolMember[]>([]);
    const [tandemSchoolOptions, setTandemSchoolOptions] = useState<School[]>([]);
    useInitialize(() => {
        if (!school1.value) return;
        fetchSchool(school1.value.documentId, {
            populate: ['members', 'tandemSchools', 'tandemSchools.members']
        }).then(({ school }) => {
            if (school) {
                setSchoolMemberOptions(school.members.filter((m) => !isPupilAccount(m)) ?? []);
                setTandemSchoolOptions(school.tandemSchools ?? []);
            }
        });
    });

    /*
    Derived, not state: the selectable members follow from the chosen tandem school. As an effect
    it also ran on every change of tandemSchoolOptions -- including the one when the fetch above
    resolves, which cleared an already picked member list. The clearing now sits in the handler
    that actually changes the school.
    */
    const tandemSchoolMemberOptions = useMemo(() => {
        const selectedTandemSchool = tandemSchoolOptions.find(
            (s) => s.documentId === school2.value?.documentId
        );
        return selectedTandemSchool?.members.filter((m) => !isPupilAccount(m)) ?? [];
    }, [school2.value, tandemSchoolOptions]);

    const handleTandemSchoolChange = ({
        target
    }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const school = tandemSchoolOptions.find((s) => s.documentId === target.value);
        updateForm(target.name, school);
        // The members of the previous tandem school do not belong to the new one.
        if (members2.value?.length) updateForm('members2', []);
    };

    return (
        <Stack gap={3}>
            <H6 component='h3'>{t('pp_participants_title_1')}</H6>
            <Stack gap={1}>
                <LabelSmall>{t('pp_participants_your_school')}</LabelSmall>
                <Body1>{school1.value?.name}</Body1>
            </Stack>

            <SMASCHAutocomplete
                name='members1'
                ariaLabel='members of your school-input'
                isRequired={members1.isMandatory}
                value={members1.value as any}
                onChange={updateForm}
                label={t('pp_invite_1')}
                options={schoolMemberOptions}
                getOptionId={(option: NestedSchoolMember) => option.id.toString()}
                getOptionLabel={(option: NestedSchoolMember) => option.username}
            />
            <H6 component='h3'>{t('pp_participants_title_2')}</H6>
            <SMASCHSelect
                name='school2'
                required={school2.isMandatory}
                value={school2.value?.documentId ?? ''}
                label={t('pp_tandemschool')}
                options={tandemSchoolOptions.map(({ name, documentId }) => ({
                    value: documentId,
                    displayText: name
                }))}
                onChange={handleTandemSchoolChange}
            />

            <SMASCHAutocomplete
                name='members2'
                ariaLabel='members of your tandem school-input'
                isRequired={members2.isMandatory}
                value={members2.value ?? []}
                onChange={updateForm}
                label={t('pp_invite_2')}
                options={tandemSchoolMemberOptions}
                getOptionId={(option: NestedSchoolMember) => option.id.toString()}
                getOptionLabel={(option: NestedSchoolMember) => option.username}
                helperText={t('pp_invite_note')}
            />

            <MandatoryInputHint />
            <Stack sx={{ backgroundColor: colors.secondaryLight }} p={2}>
                <Body1>{t('pp_snackbar_1')}</Body1>
            </Stack>
        </Stack>
    );
};
export default PPStepParticipants;
