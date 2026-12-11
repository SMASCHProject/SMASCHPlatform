import styled from '@emotion/styled';
import { shouldForwardProps } from '../../utils';
import { LabelMedium } from '../../styles';
import { Theme } from '@emotion/react';

const PasswordHint = styled(LabelMedium, shouldForwardProps)<{
    hasError: boolean;
    isStarted: boolean;
    isFocusedEnd: boolean;
}>`
    color: ${({ theme, hasError, isStarted, isFocusedEnd }) => getPasswordHintColor({ theme, hasError, isStarted, isFocusedEnd })};
`;

const getPasswordHintColor = ({
    theme,
    hasError,
    isStarted,
    isFocusedEnd
}: {
    theme: Theme;
    hasError: boolean;
    isStarted: boolean;
    isFocusedEnd: boolean;
}) => {
    if (!isStarted) {
        // Resting state: these are informational instructions the user must read before
        // typing, not a disabled control -- so they need AA text contrast, not the 38%
        // disabledText token (which fails 4.5:1 on the surface). See docs/de/10-entwicklung/testen.md.
        return theme.colors.onSurfaceSecondary;
    } else if (!isFocusedEnd && hasError) {
        return theme.colors.onSurfaceSecondary;
    } else if (hasError && isFocusedEnd) {
        return theme.colors.error;
    } else {
        return theme.colors.onSurface;
    }
};

export { PasswordHint };
