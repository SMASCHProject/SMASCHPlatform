'use client';
import { Row, Body2 } from '../../styles';
import { useTheme } from '@emotion/react';
import { ToolTip } from '../tooltip/Tooltip';

type Props = {
    label: string;
    required?: boolean;
    tooltip?: string;
};
const TextFieldLabel = ({ label, required, tooltip }: Props) => {
    const { colors } = useTheme();

    return (
        <Row stretch>
            <Body2 color={colors.outline} mr={0.5}>
                {label}
            </Body2>
            {required ? <Body2 color={colors.primary}>*</Body2> : null}
            {tooltip ? <ToolTip content={tooltip} /> : null}
        </Row>
    );
};

export { TextFieldLabel };
