'use client';
import { ModalProps, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { EllipsedH5, Row } from '../../../styles';
import { FilledButton, OutlinedButton } from '../../buttons';
import { LinearStepper } from '../linear-stepper/LinearStepper';
import { StepDetails } from '../types';
import { ModalStepperContainer, ModalStepperContent } from './styles';

interface ModalStepperProps extends Omit<ModalProps, 'children'> {
    title: string;
    submitText?: string;
    isSubmitDisabled?: boolean;
    onClose: () => void;
    steps: StepDetails[];
    activeStep: number;
    onNextStep?: () => void;
    onPreviousStep?: () => void;
}

const ModalStepper = ({
    title,
    submitText,
    isSubmitDisabled,
    onClose,
    steps,
    activeStep,
    onNextStep,
    onPreviousStep,
    ...props
}: ModalStepperProps) => {
    const t = useTranslations('general');
    const titleId = useId();

    const isFirstStep = activeStep === 0;
    const isLastStep = activeStep === steps.length - 1;

    const onChangeStep = (selectedStep: number) => {
        if (selectedStep === activeStep + 1) {
            onNextStep?.();
        } else if (selectedStep === activeStep - 1) {
            onPreviousStep?.();
        }
    };
    return (
        <ModalStepperContainer
            onClose={onClose}
            // prevents click propagation on backdrop click
            onClick={(e) => e.stopPropagation()}
            {...props}
        >
            {/* MUI `Modal` brings no role of its own -- see ModalDialog. */}
            <ModalStepperContent role='dialog' aria-modal='true' aria-labelledby={titleId}>
                <EllipsedH5 id={titleId} component='h2'>
                    {title}
                </EllipsedH5>
                <LinearStepper
                    hideButtons
                    activeStep={activeStep}
                    steps={steps}
                    pb={4}
                    onChangeStep={onChangeStep}
                />
                <Stack justifyContent='space-between' flexDirection='row' alignItems='center'>
                    <OutlinedButton
                        label={t('cancel')}
                        onClick={(e) => {
                            e.stopPropagation();
                            onClose();
                        }}
                    />

                    <Row gap={2}>
                        {isFirstStep ? null : (
                            <OutlinedButton label={t('back')} onClick={onPreviousStep} />
                        )}
                        {/*
                            On the last step this is the submit button. Submitting runs through
                            onNextStep as well -- both call sites branch on isLastStep there.
                        */}
                        <FilledButton
                            label={isLastStep ? (submitText ?? t('submit')) : t('continue')}
                            onClick={onNextStep}
                            disabled={isSubmitDisabled}
                        />
                    </Row>
                </Stack>
            </ModalStepperContent>
        </ModalStepperContainer>
    );
};

export { ModalStepper };
