'use client';
import { BoxProps, Stack } from '@mui/material';
import { Body1, H6 } from '../../styles';
import { Row } from '../../styles/common-styles';
import { ToolTip } from '../tooltip/Tooltip';

interface IntroProps extends BoxProps {
    title: string;
    description?: string;
    tooltip?: string;
}
const Intro = ({ title, description, tooltip, ...boxProps }: IntroProps) => {
    return (
        <Stack gap={1}>
            <Row {...boxProps}>
                <H6>{title}</H6>
                {tooltip ? <ToolTip content={tooltip} /> : null}
            </Row>
            {description ? <Body1>{description}</Body1> : null}
        </Stack>
    );
};

export { Intro };
