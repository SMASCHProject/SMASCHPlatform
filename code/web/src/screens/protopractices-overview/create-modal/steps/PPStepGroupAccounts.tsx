'use client';
import { Add, Close } from '@mui/icons-material';
import { Stack } from '@mui/material';
import { produce } from 'immer';
import { useTranslations } from 'next-intl';
import React from 'react';
import { fetchTakenUsernames } from '../../../../api/users';
import { IconButton, TextButton } from '../../../../components';
import { MandatoryInputHint, SMASCHTextField } from '../../../../components/inputs';
import { PasswordInput } from '../../../../components/password-input/PasswordInput';
import { useDebounceEffect } from '../../../../hooks';
import { getLogger } from '../../../../logger/logger';
import { Body1, Column, H6 } from '../../../../styles';
import { initialGroupAccountsForm } from '../CreateProtopracticeModal';
import { PPPupilsForm, PupilAccountForm, StepProps } from '../types';

const logger = getLogger('ppStepGroupAccounts');

// How long to wait after the last keystroke before checking a name against the CMS.
const USERNAME_CHECK_DEBOUNCE_MS = 400;

type Props = StepProps<PPPupilsForm> & {
    // Lifted to the parent modal: a submit-time 400 (a name taken between the live check and the
    // actual submit) refreshes the same state from there, after jumping back to this step.
    takenUsernames: string[];
    setTakenUsernames: (taken: string[]) => void;
};

const PPStepGroupAccounts = ({ form, updateForm, takenUsernames, setTakenUsernames }: Props) => {
    const { pupilAccounts1, pupilAccounts2 } = form;
    const t = useTranslations('pp');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const t_general = useTranslations('general');

    const candidateUsernames = [...(pupilAccounts1.value ?? []), ...(pupilAccounts2.value ?? [])]
        .map((account) => account.groupname.value?.trim())
        .filter((value): value is string => !!value);

    useDebounceEffect(
        () => {
            if (candidateUsernames.length === 0) {
                setTakenUsernames([]);
                return;
            }
            fetchTakenUsernames(candidateUsernames).then(({ taken }) => setTakenUsernames(taken));
        },
        USERNAME_CHECK_DEBOUNCE_MS,
        [candidateUsernames.join('|')]
    );

    // The check sends trimmed names and the CMS answers with them as sent.
    const isNameTaken = (value?: string) => !!value && takenUsernames.includes(value.trim());

    const addGroupAccount = (accountform: 'pupilAccounts1' | 'pupilAccounts2') => () => {
        const accountForms = form[accountform].value;
        if (accountForms !== undefined)
            updateForm(accountform, [...accountForms, initialGroupAccountsForm]);
    };

    const removeGroupAccount =
        (accountform: 'pupilAccounts1' | 'pupilAccounts2', index: number) => () => {
            const accountForms = form[accountform].value;

            if (accountForms !== undefined) {
                const update = produce(accountForms, (draft) => {
                    draft.splice(index, 1);
                });
                updateForm(accountform, update);
            }
        };

    const renderGroupAccountForm = (
        formInForm: PupilAccountForm,
        index: number,
        formname: 'pupilAccounts1' | 'pupilAccounts2'
    ) => {
        const { groupname, password } = formInForm;
        const accountForms = form[formname].value;
        if (!accountForms) return null;

        const handleChange = ({
            target
        }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            // A name taken in the CMS is checked separately (debounced, see `isNameTaken`) --
            // this only guards against two fields across both groups sharing a value.
            const nameAlreadyInUse =
                pupilAccounts1.value?.some(
                    (pupilAccount) => pupilAccount.groupname.value === target.value
                ) ||
                pupilAccounts2.value?.some(
                    (pupilAccount) => pupilAccount.groupname.value === target.value
                );
            const updatedContributorForms = produce(accountForms, (draft) => {
                const input = target.name as keyof PupilAccountForm;
                if (!draft || !draft[index] || !draft[index][input]) {
                    logger.warn({ input, formname, index }, 'Form input not found in state');
                    return;
                }
                draft[index][input].value = target.value;
                draft[index][input].hasError = nameAlreadyInUse;
            });

            updateForm(formname, updatedContributorForms);
        };

        const formId = formname + index.toString();

        return (
            <Column key={formId}>
                {index !== 0 && (
                    <IconButton
                        aria-label={t_a11y('remove_group_account')}
                        icon={<Close />}
                        onClick={removeGroupAccount(formname, index)}
                        sx={{ alignSelf: 'flex-end' }}
                    />
                )}
                <SMASCHTextField
                    fullWidth
                    name='groupname'
                    isValid={!groupname.hasError && !isNameTaken(groupname.value)}
                    required={groupname.isMandatory}
                    label={t('pp_group_name')}
                    value={groupname.value ?? ''}
                    onChange={handleChange}
                    sx={{ mb: 3 }}
                    errorText={t('group_name_already_exists')}
                />

                <PasswordInput
                    name='password'
                    required={password.isMandatory}
                    placeholder={t_general('password')}
                    value={password.value}
                    onChange={handleChange}
                    label={t_general('password')}
                    autoComplete='new-password'
                    isValid={password.value !== undefined && password.value.length > 0}
                />
            </Column>
        );
    };

    return (
        <Stack gap={3}>
            <Stack>
                <H6 component='h3'>{t('pp_group1_title')}</H6>
                <Body1>{t('pp_group1_info')}</Body1>
            </Stack>
            {pupilAccounts1.value?.map((form, index) =>
                renderGroupAccountForm(form, index, 'pupilAccounts1')
            )}
            <TextButton
                label={t('pp_add_group_account')}
                icon={<Add />}
                onClick={addGroupAccount('pupilAccounts1')}
                sx={{ width: 'fit-content', alignSelf: 'flex-end' }}
            />
            <Stack>
                <H6 component='h3'>{t('pp_group2_title')}</H6>
                <Body1>{t('pp_group2_info')}</Body1>
            </Stack>
            {pupilAccounts2.value?.map((form, index) =>
                renderGroupAccountForm(form, index, 'pupilAccounts2')
            )}
            <TextButton
                label={t('pp_add_group_account')}
                icon={<Add />}
                onClick={addGroupAccount('pupilAccounts2')}
                sx={{ width: 'fit-content', alignSelf: 'flex-end' }}
            />
            <MandatoryInputHint />
        </Stack>
    );
};
export default PPStepGroupAccounts;
