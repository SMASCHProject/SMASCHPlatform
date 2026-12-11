import { produce } from 'immer';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { ROUTES } from '../../../../constants';
import { createProtopractice } from '../../../api/protopractices/createProtopractice';
import { fetchTakenUsernames } from '../../../api/users';
import { SMASCHSnackbar } from '../../../components';
import { ModalStepper } from '../../../components/stepper';
import { useNavigateTo, useToggle } from '../../../hooks';
import { getLogger } from '../../../logger/logger';
import { Admin, SchoolMember } from '../../../types';
import { mapCreateProtopracticeFormToBody } from '../../../types/Protopractice/mapping/mapCreateProtopracticeForm';
import { ProtopracticeTemplate } from '../../../types/ProtopracticeTemplate';
import { checkIsFormValid } from '../../../utils';
import PPStepGeneral from './steps/PPStepGeneral';
import PPStepGroupAccounts from './steps/PPStepGroupAccounts';
import PPStepParticipants from './steps/PPStepParticipants';
import { CreatePPStep, ProtopracticeForm } from './types';

const logger = getLogger('createProtopractice');

type Props = {
    isOpen: boolean;
    close: () => void;
    user: SchoolMember | Admin;
    templates: ProtopracticeTemplate[];
};

export const initialGroupAccountsForm = {
    groupname: { value: '', isMandatory: true },
    password: { value: '', isMandatory: true }
};

const mapNumberToStep = (step: number) => {
    switch (step) {
        case 0:
            return CreatePPStep.General;
        case 1:
            return CreatePPStep.Participants;
        case 2:
            return CreatePPStep.GroupAccounts;
    }
};

export const CreateProtopracticeModal = ({ isOpen, close, user, templates }: Props) => {
    const t = useTranslations('pp');
    const t_general = useTranslations('general');
    const t_error = useTranslations('error');
    const navigateTo = useNavigateTo();
    const [activeStep, setActiveStep] = useState(0);
    const [fieldsDirty, setFieldsDirty] = useState<(keyof ProtopracticeForm)[]>([]);
    const [isLoading, setIsLoading] = useToggle();
    // Group-account names the CMS already knows about. Lifted here (rather than local to
    // PPStepGroupAccounts) so a submit-time 400 can refresh it and jump back to that step.
    const [takenUsernames, setTakenUsernames] = useState<string[]>([]);

    const [showSnackbar, toggleSnackbar] = useToggle();
    const [snackbarMessage, setSnackbarMessage] = useState('');

    const initialForm = {
        [CreatePPStep.General]: {
            templateId: { value: undefined, isMandatory: true },
            title: { value: '', isMandatory: true }
        },
        [CreatePPStep.Participants]: {
            school1: { value: user.school, isMandatory: true },
            school2: { value: undefined, isMandatory: true },
            members1: { value: [], isMandatory: true },
            members2: { value: [], isMandatory: true }
        },
        [CreatePPStep.GroupAccounts]: {
            pupilAccounts1: { value: [initialGroupAccountsForm], isMandatory: true },
            pupilAccounts2: { value: [initialGroupAccountsForm], isMandatory: true }
        }
    };
    const [forms, updateForms] = useState<ProtopracticeForm>(initialForm);

    const closePopup = () => {
        const shouldClose = fieldsDirty.length === 0 || confirm();
        if (shouldClose) {
            close();
            updateForms(initialForm);
        }
    };

    const toggleSuccessSnackbar = () => {
        setSnackbarMessage(t('create_pp_success_message'));
        toggleSnackbar();
    };

    const toggleErrorSnackbar = (message?: string) => {
        setSnackbarMessage(message ?? t_error('title'));
        toggleSnackbar();
    };

    const updateFormValue = (step: CreatePPStep) => (input: string, value: unknown) =>
        updateForms((state) =>
            produce(state, (draft) => {
                if (!draft[step] || !draft[step][input]) {
                    logger.warn({ input, step }, 'Form input not found in state');
                    return;
                }
                draft[step][input].value = value;
            })
        );
    const isContinueDisabled = useMemo(() => {
        if (isLoading) return true;
        const currentStep = mapNumberToStep(activeStep);
        if (currentStep === undefined) return true;
        if (currentStep === CreatePPStep.GroupAccounts) {
            const pupilAccounts1 = forms[CreatePPStep.GroupAccounts].pupilAccounts1.value;
            const pupilAccounts2 = forms[CreatePPStep.GroupAccounts].pupilAccounts2.value;

            if (!pupilAccounts1 || !pupilAccounts2) {
                logger.warn('Missing values for one or both pupil group accounts');
                return false;
            }

            const allGroupAccClean1 = pupilAccounts1.every(checkIsFormValid);
            const allGroupAccClean2 = pupilAccounts2.every(checkIsFormValid);
            const hasTakenName = [...pupilAccounts1, ...pupilAccounts2].some((account) =>
                takenUsernames.includes(account.groupname.value?.trim() ?? '')
            );

            return !allGroupAccClean1 || !allGroupAccClean2 || hasTakenName;
        }

        const form = forms[currentStep];

        const isFormValid = checkIsFormValid(form);
        return !isFormValid;
    }, [activeStep, forms, isLoading, takenUsernames]);

    if (!user.school) return null;

    const steps = [
        {
            label: t('pp_step_1'),
            content: (
                <PPStepGeneral
                    form={forms[CreatePPStep.General]}
                    updateForm={updateFormValue(CreatePPStep.General)}
                    templates={templates}
                />
            )
        },
        {
            label: t('pp_step_2'),
            content: (
                <PPStepParticipants
                    form={forms[CreatePPStep.Participants]}
                    updateForm={updateFormValue(CreatePPStep.Participants)}
                />
            )
        },
        {
            label: t('pp_step_3'),
            content: (
                <PPStepGroupAccounts
                    form={forms[CreatePPStep.GroupAccounts]}
                    updateForm={updateFormValue(CreatePPStep.GroupAccounts)}
                    takenUsernames={takenUsernames}
                    setTakenUsernames={setTakenUsernames}
                />
            )
        }
    ];

    async function onSubmit() {
        try {
            setIsLoading(true);
            const protopracticeData = mapCreateProtopracticeFormToBody(forms, user, templates);
            const { protopracticeId, error, usernameTaken } =
                await createProtopractice(protopracticeData);

            if (usernameTaken) {
                // A name became taken between the live check and this submit -- refresh the
                // authoritative list, jump back to the step that shows it, and keep the wizard
                // open instead of reporting a generic failure.
                const groupAccountsForm = forms[CreatePPStep.GroupAccounts];
                const submittedNames = [
                    ...(groupAccountsForm.pupilAccounts1.value ?? []),
                    ...(groupAccountsForm.pupilAccounts2.value ?? [])
                ]
                    .map((account) => account.groupname.value?.trim())
                    .filter((value): value is string => !!value);
                const { taken } = await fetchTakenUsernames(submittedNames);
                setTakenUsernames(taken);
                setActiveStep(CreatePPStep.GroupAccounts);
                setIsLoading(false);
                toggleErrorSnackbar(t('group_accounts_taken_error'));
                return;
            }

            if (error) toggleErrorSnackbar(error);
            else {
                toggleSuccessSnackbar();
                setFieldsDirty([]);
                close();
                setIsLoading(false);
                navigateTo(ROUTES.Protopractices + '/' + protopracticeId);
            }
        } catch (error) {
            setIsLoading(false);

            logger.error({ err: error }, 'Could not save protopractice');
            if (error instanceof Error) toggleErrorSnackbar(`${error.message}`);
            else toggleErrorSnackbar();
        }
    }

    const isLastStep = activeStep === steps.length - 1;

    const onPrevious = () => {
        const backStep = activeStep - 1;
        setActiveStep(backStep);
    };

    const onNext = () => {
        if (isLastStep) onSubmit();
        else {
            const nextStep = activeStep + 1;
            setActiveStep(nextStep);
        }
    };

    return (
        <>
            <ModalStepper
                title={t('create')}
                open={isOpen}
                submitText={t_general('save')}
                onClose={closePopup}
                steps={steps}
                activeStep={activeStep}
                onNextStep={onNext}
                onPreviousStep={onPrevious}
                isSubmitDisabled={isContinueDisabled}
            />

            <SMASCHSnackbar
                isOpen={showSnackbar}
                toggleIsOpen={toggleSnackbar}
                message={snackbarMessage}
            />
        </>
    );
};
