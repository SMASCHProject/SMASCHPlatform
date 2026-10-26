import { CircularProgress, Stack } from '@mui/material';
import { produce } from 'immer';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { updateOwnProfile } from '../../../api/users';
import { ModalDialog, SMASCHSnackbar } from '../../../components';
import { useLocale, useToggle } from '../../../hooks';
import { getLogger } from '../../../logger/logger';
import { Admin, mapEditUserFormToUserBody, SchoolMember } from '../../../types';
import { isObjectEmpty } from '../../../utils';
import { PersonalInformationSection } from './sections/PersonalInformationSection';
import { PrivacySection } from './sections/PrivacySection';
import { SkillsAndInterestsSection } from './sections/SkillsAndInterestsSection';
import { ProfileForm } from './types';

const logger = getLogger('editProfile');

type Props = {
    isOpen: boolean;
    close: () => void;
    user: SchoolMember | Admin;
};

export const EditProfileModal = ({ isOpen, close, user }: Props) => {
    const t = useTranslations('general');
    const t_error = useTranslations('error');
    const router = useRouter();
    const { locale: currentLocale } = useLocale();
    const [isLoading, setIsLoading] = useState(false);
    const [fieldsDirty, setFieldsDirty] = useState<(keyof ProfileForm)[]>([]);
    const {
        pronouns,
        firstname,
        lastname,
        job,
        additionalRole,
        interests,
        allowedToContact,
        profileVisibility
    } = user;
    const subjects = user.subjects.filter(({ locale }) => locale === currentLocale);
    const spokenLanguages = user.spokenLanguages.filter(({ locale }) => locale === currentLocale);

    const [showSnackbar, toggleSnackbar] = useToggle();
    const [snackbarMessage, setSnackbarMessage] = useState('');

    const initialForm = {
        pronouns: { value: pronouns, isMandatory: true },
        firstname: { value: firstname, isMandatory: true },
        lastname: { value: lastname, isMandatory: true },
        function: { value: job?.text, isMandatory: false },
        languages: { value: spokenLanguages, isMandatory: false },
        subjects: { value: subjects, isMandatory: false },
        additionalRole: { value: additionalRole?.text, isMandatory: false },
        interests: { value: interests?.text, isMandatory: false },
        profileVisibility: {
            value: profileVisibility,
            isMandatory: true
        },
        allowedToContact: {
            value: allowedToContact,
            isMandatory: true
        }
    };
    const [form, updateForm] = useState<ProfileForm>(initialForm);

    const closePopup = () => {
        const shouldClose =
            fieldsDirty.length === 0 || confirm(t('edit_profile_navigation_warning'));
        if (shouldClose) {
            close();
            updateForm(initialForm);
        }
    };

    const toggleSuccessSnackbar = () => {
        setSnackbarMessage(t('edit_success_message'));
        toggleSnackbar();
    };

    const toggleErrorSnackbar = (message?: string) => {
        setSnackbarMessage(message ?? t_error('title'));
        toggleSnackbar();
    };

    const updateFormValue = (input: string, value: unknown) => {
        !fieldsDirty.includes(input) && setFieldsDirty(() => [...fieldsDirty, input]);
        updateForm((state) =>
            produce(state, (draft) => {
                if (!draft[input]) {
                    logger.warn({ input }, 'Form input not found in state');
                    return;
                }
                draft[input].value = value;
            })
        );
    };

    const isSaveDisabled = useMemo(() => {
        if (isLoading) return true;
        const noChanges = fieldsDirty.length === 0;
        const hasErrorOrMandatoryMissing = (form: ProfileForm) => {
            return !!Object.keys(form).find((inputName) => {
                const { isMandatory, hasError, value } = form[inputName];
                const mandatoryValueMissing = isMandatory && isObjectEmpty(value);
                return hasError || mandatoryValueMissing;
            });
        };

        const errorInForm = hasErrorOrMandatoryMissing(form);

        return noChanges || errorInForm;
    }, [isLoading, form, fieldsDirty.length]);

    async function onSave() {
        setIsLoading(true);
        try {
            if (!user.id || fieldsDirty.length === 0) {
                !user.id && logger.warn('Cannot update user: no current user id');
                return;
            }
            const updatedValues: Partial<ProfileForm> = fieldsDirty.reduce(
                (values, updatedField) => {
                    return { ...values, [updatedField]: form[updatedField] };
                },
                {} as Partial<ProfileForm>
            );

            const userData = await mapEditUserFormToUserBody(updatedValues);

            const res = await updateOwnProfile(userData);

            if (res.error) {
                toggleErrorSnackbar(`${res.error.message}`);
                setIsLoading(false);
            } else {
                setIsLoading(false);
                toggleSuccessSnackbar();
                setFieldsDirty([]);
                close();
                router.refresh();
            }
        } catch (error) {
            setIsLoading(false);
            logger.error({ err: error, userId: user.id }, 'Could not save profile');
            error instanceof Error
                ? toggleErrorSnackbar(`${error.message}`)
                : toggleErrorSnackbar();
        }
    }

    return (
        <>
            <ModalDialog
                title={t('my_profile')}
                open={isOpen}
                onClose={closePopup}
                submitText={t('save')}
                isSubmitDisabled={isSaveDisabled}
                onSubmit={onSave}
                modalContentStyle={{
                    overflowY: isLoading ? 'hidden' : 'scroll',
                    overflowX: 'hidden',
                    maxWidth: 'calc(100% - 112px)'
                }}
            >
                {isLoading ? (
                    <Stack justifyContent='center' alignItems='center' p={20}>
                        <CircularProgress size={40} />
                    </Stack>
                ) : (
                    <Stack gap={2} mt={2} mb={5}>
                        <PersonalInformationSection
                            form={form}
                            user={user}
                            updateForm={updateFormValue}
                            toggleSnackbar={toggleSuccessSnackbar}
                        />
                        <SkillsAndInterestsSection
                            form={form}
                            user={user}
                            updateForm={updateFormValue}
                        />
                        <PrivacySection form={form} user={user} updateForm={updateFormValue} />
                    </Stack>
                )}
            </ModalDialog>

            <SMASCHSnackbar
                isOpen={showSnackbar}
                toggleIsOpen={toggleSnackbar}
                message={snackbarMessage}
            />
        </>
    );
};
