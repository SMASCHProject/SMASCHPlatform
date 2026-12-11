import { Add, Close } from '@mui/icons-material';
import { Stack } from '@mui/material';
import { produce } from 'immer';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { fetchTakenUsernames } from '../../../api/users';
import {
    createGroupAccounts,
    deleteGroupAccount,
    updateGroupaccount
} from '../../../api/users/updateGroupaccounts';
import { IconButton, ModalDialog, SMASCHTextField, TextButton } from '../../../components';
import { MandatoryInputHint } from '../../../components/inputs';
import { PasswordInput } from '../../../components/password-input/PasswordInput';
import { useDebounceEffect, useTheme, useToggle } from '../../../hooks';
import { getLogger } from '../../../logger/logger';
import { Body1, Column, LabelMedium } from '../../../styles';
import { PupilsGroup } from '../../../types';
import { RCreateGroupAccountBody, RUpdateGroupAccountBody } from '../../../types/Protopractice';
import { checkIsFormValid } from '../../../utils';
import { makeStrapiRelation } from '../../../utils/mapping';
import { initialGroupAccountsForm } from '../../protopractices-overview/create-modal/CreateProtopracticeModal';
import { PupilAccountForm } from '../../protopractices-overview/create-modal/types';

// How long to wait after the last keystroke before checking a name against the CMS.
const USERNAME_CHECK_DEBOUNCE_MS = 400;

const logger = getLogger('editGroupAccounts');

// Signals a submit-time 400 from the CMS (a name became taken between the live check and the
// submit) so the catch block below can tell it apart from a hard failure.
class UsernameTakenError extends Error {}

type Props = {
    isOpen: boolean;
    close: (shouldRefresh?: boolean) => void;
    protopracticeId: string;
    schoolId: number;
    currentAccounts: PupilsGroup[];
};

// A row of an existing account carries its id: rows can be removed from the middle, so the
// position is no identity. New rows have none.
type AccountRow = { accountId?: number; form: PupilAccountForm };

type SavedUsernames = Record<number, string>;

const makeInitialRows = (accs: PupilsGroup[]): AccountRow[] => {
    if (accs.length === 0) return [{ form: initialGroupAccountsForm }];
    return accs.map((account) => ({
        accountId: account.id,
        form: {
            groupname: { value: account.username, isMandatory: true },
            password: { value: '', isMandatory: false }
        }
    }));
};

const EditGroupAccountsModal = ({
    isOpen,
    close,
    protopracticeId,
    schoolId,
    currentAccounts
}: Props) => {
    const t = useTranslations('general');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const t_pp = useTranslations('pp');
    const { colors } = useTheme();

    // Names the CMS already knows about (any user, not just this PP's accounts), populated by the
    // debounced live check below and re-checked once more right before submit.
    const [takenUsernames, setTakenUsernames] = useState<string[]>([]);
    // PasswordInput manages the visibility of the password fields itself.
    const [isLoading, setIsLoading] = useToggle();

    const [accountRows, setAccountRows] = useState<AccountRow[]>(makeInitialRows(currentAccounts));
    // Renames the CMS already accepted while the dialog is open, by account id. `currentAccounts`
    // is only refreshed on close, so a retry after a failed submit needs these to neither re-check
    // nor re-send a name that by now belongs to the account itself.
    const [savedUsernames, setSavedUsernames] = useState<SavedUsernames>({});

    /*
    Two things used to share one effect. The reset now happens during render, so the fields are
    never painted with the previous account's values, and the fetch only runs when the dialog
    actually opens instead of on every open *and* close.
    */
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) {
            setAccountRows(makeInitialRows(currentAccounts));
            setSavedUsernames({});
        }
    }

    const findAccount = (accountId?: number) => currentAccounts.find(({ id }) => id === accountId);

    const usernameOf = (accountId: number | undefined, saved: SavedUsernames) =>
        accountId === undefined
            ? undefined
            : (saved[accountId] ?? findAccount(accountId)?.username);

    // A pre-filled rename field keeps the account's own current name -- checking that name
    // against the CMS would always come back "taken" (it belongs to this very account).
    const getCandidateUsernames = (saved: SavedUsernames) =>
        accountRows
            .map(({ accountId, form }) => ({ accountId, value: form.groupname.value?.trim() }))
            .filter(({ accountId, value }) => !!value && value !== usernameOf(accountId, saved))
            .map(({ value }) => value as string);

    const candidateUsernames = getCandidateUsernames(savedUsernames);

    useDebounceEffect(
        () => {
            if (!isOpen || candidateUsernames.length === 0) {
                setTakenUsernames([]);
                return;
            }
            fetchTakenUsernames(candidateUsernames).then(({ taken }) => setTakenUsernames(taken));
        },
        USERNAME_CHECK_DEBOUNCE_MS,
        [isOpen, candidateUsernames.join('|')]
    );

    // The check sends trimmed names and the CMS answers with them as sent.
    const isNameTaken = (value?: string) => !!value && takenUsernames.includes(value.trim());

    const isSubmitDisabled = useMemo(() => {
        return (
            isLoading ||
            !accountRows.every(({ form }) => checkIsFormValid(form)) ||
            accountRows.some(({ form }) => isNameTaken(form.groupname.value))
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accountRows, isLoading, takenUsernames]);

    const handleSubmit = async () => {
        setIsLoading(true);

        const sortedForms = accountRows.reduce(
            (acc, { accountId, form }) => {
                const existingAccount = findAccount(accountId);
                const groupname = form.groupname.value?.trim() ?? '';
                if (!existingAccount) {
                    acc.toCreate.push({
                        groupname,
                        password: form.password.value ?? '',
                        school: makeStrapiRelation({ id: schoolId })
                    });
                } else {
                    const hasNewName =
                        groupname !== usernameOf(existingAccount.id, savedUsernames) &&
                        groupname !== '';
                    const hasNewPassword = form.password.value !== '';
                    const shouldUpdate = hasNewName || hasNewPassword;

                    if (shouldUpdate && groupname !== '') {
                        acc.toUpdate.push({
                            id: existingAccount.id,
                            username: groupname,
                            password: form.password.value ?? undefined
                        });
                    }
                }
                return acc;
            },
            {
                toCreate: [] as RCreateGroupAccountBody[],
                toUpdate: [] as RUpdateGroupAccountBody[]
            }
        );
        const keptAccountIds = new Set(accountRows.map(({ accountId }) => accountId));
        const accountsToDelete = currentAccounts.filter(({ id }) => !keptAccountIds.has(id));

        // The renames that went through in this submit, for the retry below.
        let saved = savedUsernames;

        /*
        The order keeps a retry after a taken name safe: the dialog stays open then, with
        `currentAccounts` unchanged. Renames run first and are remembered in `savedUsernames`, so
        they are not sent again. The CMS creates either all new accounts or, on a taken name, none.
        Deletes run last -- run first, the retry would delete the same accounts again and fail.
        */
        try {
            if (sortedForms.toUpdate.length > 0) {
                const updateResponse = await Promise.all(
                    sortedForms.toUpdate.map((update) => updateGroupaccount(update))
                );
                const renamed = sortedForms.toUpdate.filter(
                    (_update, index) => updateResponse[index]?.success
                );
                if (renamed.length > 0) {
                    saved = { ...saved };
                    renamed.forEach(({ id, username }) => {
                        if (username) saved[id] = username;
                    });
                    setSavedUsernames(saved);
                }

                if (updateResponse.some((res) => res?.usernameTaken))
                    throw new UsernameTakenError();
                updateResponse.forEach((res) => {
                    if (res?.error) throw new Error(res.error);
                });
            }

            if (sortedForms.toCreate.length > 0) {
                const { error: createError, usernameTaken } = await createGroupAccounts(
                    protopracticeId,
                    sortedForms.toCreate
                );
                if (usernameTaken) throw new UsernameTakenError();
                if (createError) throw new Error(createError);
            }

            if (accountsToDelete.length > 0) {
                const deleteResponse = await Promise.all(
                    accountsToDelete.map(({ id }) => deleteGroupAccount(id))
                );

                if (deleteResponse.some((res) => !res.success))
                    throw new Error('Deleting one or more group accounts failed.');
            }

            setIsLoading(false);
            onClose(true);
        } catch (e) {
            if (e instanceof UsernameTakenError) {
                // A name became taken between the live check and this submit -- refresh the
                // authoritative list so the offending field shows the error, and keep the modal
                // open instead of reporting a generic failure. Built from `saved`: the state
                // update above has not reached this closure yet.
                const { taken } = await fetchTakenUsernames(getCandidateUsernames(saved));
                setTakenUsernames(taken);
                setIsLoading(false);
                return;
            }
            logger.error({ err: e }, 'Could not update group accounts');
            setIsLoading(false);
        }
    };

    const onClose = (shouldRefresh?: boolean) => {
        setAccountRows(makeInitialRows(currentAccounts));
        setSavedUsernames({});
        setIsLoading(false);
        close(shouldRefresh);
    };

    const removeGroupAccount = (index: number) => () => {
        const update = produce(accountRows, (draft) => {
            draft.splice(index, 1);
        });
        setAccountRows(update);
    };

    const addGroupAccount = () =>
        setAccountRows([...accountRows, { form: initialGroupAccountsForm }]);

    const renderGroupAccountForm = ({ accountId, form }: AccountRow, index: number) => {
        const { groupname, password } = form;

        const handleChange = ({
            target
        }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            // A name taken in the CMS is checked separately (debounced, see `isNameTaken`) --
            // this only guards against two fields in this very form sharing a value.
            const nameAlreadyInUse = accountRows.some(
                ({ form }) => form.groupname.value === target.value
            );
            const passwordInvalid =
                target.name === 'password' && target.value.length > 0 && target.value.length < 9;
            const updatedRows = produce(accountRows, (draft) => {
                const input = target.name as keyof PupilAccountForm;
                if (!draft || !draft[index] || !draft[index].form[input]) {
                    logger.warn({ input, index }, 'Form input not found in state');
                    return;
                }
                draft[index].form[input].value = target.value;
                draft[index].form[input].hasError = nameAlreadyInUse || passwordInvalid;
            });

            setAccountRows(updatedRows);
        };

        // An existing account keeps its key when a row above it is removed.
        const rowKey = accountId !== undefined ? `account-${accountId}` : `new-${index}`;

        return (
            <Column key={rowKey}>
                {index !== 0 && (
                    <IconButton
                        aria-label={t_a11y('remove_group_account')}
                        icon={<Close />}
                        onClick={removeGroupAccount(index)}
                        sx={{ alignSelf: 'flex-end' }}
                    />
                )}
                <SMASCHTextField
                    fullWidth
                    name='groupname'
                    isValid={!groupname.hasError && !isNameTaken(groupname.value)}
                    required={groupname.isMandatory}
                    label={t_pp('pp_group_name')}
                    value={groupname.value ?? ''}
                    onChange={handleChange}
                    sx={{ mb: 3 }}
                    errorText={t_pp('group_name_already_exists')}
                />

                <PasswordInput
                    name='password'
                    required={password.isMandatory}
                    placeholder={t('password')}
                    value={password.value}
                    onChange={handleChange}
                    label={t('password')}
                    isValid={!!password.value ? password.value.length > 8 : !password.isMandatory}
                />
            </Column>
        );
    };

    return (
        <ModalDialog
            title={t('group_accounts')}
            onClose={onClose}
            onSubmit={handleSubmit}
            open={isOpen}
            modalContentStyle={{
                width: 640,
                maxWidth: 'calc(100% - 112px)'
            }}
            submitText={t('save')}
            isSubmitDisabled={isSubmitDisabled}
        >
            <Stack gap={3} py={4}>
                {accountRows.map(renderGroupAccountForm)}
                <TextButton
                    label={t_pp('pp_add_group_account')}
                    icon={<Add />}
                    onClick={addGroupAccount}
                    sx={{ width: 'fit-content', alignSelf: 'flex-end' }}
                />

                <MandatoryInputHint />
                <Stack sx={{ backgroundColor: colors.secondaryLight }} p={2}>
                    <Body1>{t_pp('pp_snackbar_3')}</Body1>
                </Stack>
                <Stack gap={1}>
                    <LabelMedium>{t('new_password_helper_title')}</LabelMedium>
                    <LabelMedium>• {t('new_password_helper_length')}</LabelMedium>
                </Stack>
            </Stack>
        </ModalDialog>
    );
};

export { EditGroupAccountsModal };
