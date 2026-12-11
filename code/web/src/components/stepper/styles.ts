import styled from '@emotion/styled';
import { Box, Card, Stack, StepLabel, stepLabelClasses } from '@mui/material';
import { shouldForwardProps } from '../../utils';
import { Breakpoint } from '../../types';

const StepperContainer = styled(Stack, shouldForwardProps)`
    .MuiMobileStepper-dot {
        margin: ${({ theme }) => `0 ${theme.spacing(1)}`};
    }
`;

interface ConnectorProps {
    breakpoint: Breakpoint;
    longerConnectorLines?: boolean;
}

const StepperLabel = styled(StepLabel)(({ theme }) => ({
    [`& .${stepLabelClasses.iconContainer}`]: {
        color: theme.colors.outline
    },
    [`& .${stepLabelClasses.label}`]: {
        [`&.${stepLabelClasses.active}`]: {
            color: theme.colors.onBackground
        },
        color: theme.colors.onSurfaceSecondary,
        cursor: 'pointer'
    }
}));

const LinearStepperLabel = styled(StepperLabel)(({ theme }) => ({
    [`& .${stepLabelClasses.label}`]: {
        [`&.${stepLabelClasses.completed}`]: {
            color: theme.colors.onBackground
        },
        [`&.${stepLabelClasses.active}`]: {
            fontWeight: 600
        },
        cursor: 'default'
    }
}));

const StepperContent = styled(Card)`
    min-width: min-content;
    flex: 1;
    align-self: center;
    justify-content: space-between;
    overflow-y: auto;
    padding-left: ${({ theme }) => theme.spacing(1)};
    padding-right: ${({ theme }) => theme.spacing(1)};
`;

const StyledForm = styled('form')`
    width: 100%;
    max-width: 636px;
    display: flex;
    flex-direction: column;
`;

const StepperButtonRow = styled(Box, shouldForwardProps)<{ hasBorder: boolean }>`
    display: flex;
    flex-direction: row;
    width: 100%;
    max-width: 636px;
    height: fit-content;
    justify-content: space-between;
    gap: ${({ theme }) => theme.spacing(2)};
    flex-shrink: 0;
    border-top: ${({ theme, hasBorder }) =>
        `1px solid ${hasBorder ? theme.colors.outlineVariant : 'transparent'}`};
    padding: ${({ theme }) => `${theme.spacing(2)} ${theme.spacing(7)}`};
`;

export { StepperContainer, LinearStepperLabel, StepperContent, StyledForm, StepperButtonRow };
