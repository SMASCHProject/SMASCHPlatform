'use client';
import { StackProps, Step, StepContent, Stepper } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import { logout } from '../../../auth/logout';
import { useBreakpoint, useIsSessionExpired, useTheme, useToggle } from '../../../hooks';
import { Column, LabelMedium } from '../../../styles';
import { Breakpoint } from '../../../types';
import { FilledButton, OutlinedButton } from '../../buttons';
import {
    LinearStepperLabel,
    StepperButtonRow,
    StepperContainer,
    StepperContent,
    StyledForm
} from '../styles';
import { StepDetails } from '../types';

interface Props extends StackProps {
    activeStep: number;
    steps: StepDetails[];
    onChangeStep?: (stepIndex: number) => void;
    onSubmit?: () => void;
    isContinueDisabled?: boolean;
    submitButtonLabel?: string;
    hideButtons?: boolean;
}

const LinearStepper = ({
    activeStep,
    steps,
    onChangeStep,
    onSubmit,
    isContinueDisabled,
    submitButtonLabel,
    hideButtons,
    ...containerProps
}: Props) => {
    const t = useTranslations('general');
    const t_a11y = useTranslations('a11y');
    const breakpoint = useBreakpoint();
    const theme = useTheme();

    const isSessionExpired = useIsSessionExpired();

    const contentContainerRef = useRef<HTMLDivElement>(null);
    const formRef = useRef<HTMLFormElement>(null);

    const [isOverFlowing, setIsOverflowing] = useToggle();

    const isExpanded = breakpoint === Breakpoint.Expanded;

    useEffect(() => {
        const contentContainer = contentContainerRef.current;
        const form = formRef.current;

        // Reset scroll position after changing steps
        if (form?.scrollTop) form.scrollTo(0, 0);
        if (!form || !contentContainer) return;
        form.onscroll = () => {
            const overflowHeight = form.scrollHeight - form.clientHeight;
            const scrolledToBottom = overflowHeight - form.scrollTop < 16;
            setIsOverflowing(!scrolledToBottom);
        };

        if (contentContainer.clientHeight > form.clientHeight) setIsOverflowing(true);

        return () => {
            form.onscroll = null;
        };
    }, [activeStep, setIsOverflowing]);

    const handleNext = () => {
        if (isSessionExpired()) {
            logout();
        } else {
            const nextStep = activeStep + 1;
            onChangeStep?.(nextStep);
        }
    };

    const handleBack = () => {
        const backStep = activeStep - 1;
        onChangeStep?.(backStep);
    };

    const handleSubmit = () => {
        if (isSessionExpired()) {
            logout();
        } else {
            onSubmit?.();
        }
    };

    const isLastStep = activeStep === steps.length - 1;

    return (
        <StepperContainer {...containerProps}>
            <Stepper
                activeStep={activeStep}
                orientation={'horizontal'}
                role='group'
                aria-label={t_a11y('stepper_progress')}
                sx={{
                    height: 'fit-content',
                    my: theme.spacing(3)
                }}
            >
                {steps.map(({ label, description }, i) => (
                    <Step
                        key={label}
                        aria-current={i === activeStep ? 'step' : undefined}
                        onClick={() => onChangeStep?.(i)}
                        sx={{ cursor: onChangeStep ? 'pointer' : 'default' }}
                    >
                        <LinearStepperLabel
                            optional={
                                activeStep !== i && isExpanded ? (
                                    <LabelMedium
                                        sx={{
                                            color:
                                                activeStep > i
                                                    ? theme.colors.onBackground
                                                    : theme.colors.onSurfaceSecondary
                                        }}
                                    >
                                        {description}
                                    </LabelMedium>
                                ) : null
                            }
                        >
                            {isExpanded && label}
                        </LinearStepperLabel>
                        {description && isExpanded ? (
                            <StepContent slotProps={{ transition: { unmountOnExit: false } }}>
                                <LabelMedium>{description}</LabelMedium>
                            </StepContent>
                        ) : null}
                    </Step>
                ))}
            </Stepper>
            <StepperContent>
                <StyledForm ref={formRef}>
                    <Column gap={3} ref={contentContainerRef}>
                        {steps[activeStep]?.content}
                    </Column>
                </StyledForm>

                {hideButtons ? null : (
                    <StepperButtonRow hasBorder={isOverFlowing}>
                        <OutlinedButton onClick={handleBack} label={t('back')} />

                        <FilledButton
                            onClick={isLastStep ? handleSubmit : handleNext}
                            label={isLastStep ? (submitButtonLabel ?? t('submit')) : t('continue')}
                            disabled={isContinueDisabled}
                        />
                    </StepperButtonRow>
                )}
            </StepperContent>
        </StepperContainer>
    );
};

export { LinearStepper };
