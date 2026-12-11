import KeyboardArrowLeft from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRight from '@mui/icons-material/KeyboardArrowRight';
import { BoxProps } from '@mui/material';
import MobileStepper, { MobileStepperProps } from '@mui/material/MobileStepper';
import { useTranslations } from 'next-intl';
import { IconButton } from '../buttons';
import { SliderDotsContainer } from './styles';

interface Props extends BoxProps {
    activeStep: number;
    stepCount: number;
    handleNext: () => void;
    handleBack: () => void;
    stepperProps?: Partial<MobileStepperProps>;
}

export default function SliderDots({
    activeStep,
    stepCount,
    handleNext,
    handleBack,
    stepperProps,
    ...containerProps
}: Props) {
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');

    return (
        <SliderDotsContainer {...containerProps}>
            <MobileStepper
                variant='dots'
                position='static'
                activeStep={activeStep}
                sx={{ backgroundColor: 'transparent', flexGrow: 1, gap: 2 }}
                steps={stepCount}
                {...stepperProps}
                nextButton={
                    <IconButton
                        aria-label={t_a11y('next_slide')}
                        icon={<KeyboardArrowRight />}
                        onClick={handleNext}
                        disabled={activeStep === stepCount - 1}
                    />
                }
                backButton={
                    <IconButton
                        aria-label={t_a11y('previous_slide')}
                        icon={<KeyboardArrowLeft />}
                        onClick={handleBack}
                        disabled={activeStep === 0}
                    />
                }
            />
        </SliderDotsContainer>
    );
}
