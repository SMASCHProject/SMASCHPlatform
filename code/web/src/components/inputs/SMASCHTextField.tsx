'use client';
import { useTheme } from '@emotion/react';
import styled from '@emotion/styled';
import { HighlightOff } from '@mui/icons-material';
import {
    formHelperTextClasses,
    IconButton,
    InputBaseComponentProps,
    TextField,
    TextFieldProps
} from '@mui/material';
import { useTranslations } from 'next-intl';
import { FocusEvent, useState } from 'react';
import { TextFieldLabel } from './TextFieldLabel';

type Props = Omit<TextFieldProps, 'onError' | 'error' | 'helperText'> & {
    labelText?: string;
    allowedCharacters?: number;
    onClear?: () => void;
    isValid?: boolean;
    /* Text shown under the input field. Will be shown unless there is an errorText defined and the field is in error state */
    helperText?: string;
    /* Will only be shown when the field is dirty and isValid is false */
    errorText?: string;
    inputProps?: InputBaseComponentProps;
    tooltip?: string;
};

const SMASCHTextField = ({
    labelText,
    placeholder,
    allowedCharacters,
    onChange,
    onClear,
    isValid = true,
    inputProps,
    errorText,
    helperText,
    disabled,
    tooltip,
    ...props
}: Props) => {
    const t_forms = useTranslations('general');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const theme = useTheme();

    const [isDirty, setIsDirty] = useState(false);

    // Defaults to 0 for non string types, as we consider chars only for strings.
    const charCount = typeof props.value === 'string' ? props.value.length : 0;
    // Check if we have a value. For string type the char count is used for other types we check for undefined
    const isEmpty = typeof props.value === 'string' ? charCount === 0 : props.value === undefined;

    // We only want to show the error state for failed validation when the field is non-empty and dirty
    const inErrorState = isDirty && !isValid && !isEmpty;

    const externalHelperText = inErrorState && errorText ? errorText : helperText;

    const onBlur = (event: FocusEvent<HTMLInputElement, Element>) => {
        if (props.onBlur) props.onBlur(event);

        if (event.target.value.length > 0) {
            setIsDirty(true);
        }
    };

    return (
        <StyledTextField
            disabled={disabled}
            helperText={
                externalHelperText ??
                (allowedCharacters
                    ? t_forms('characters', {
                          count: charCount,
                          allowed: allowedCharacters
                      })
                    : undefined)
            }
            placeholder={tooltip ? undefined : placeholder}
            error={inErrorState}
            onChange={onChange}
            {...props}
            label={
                labelText ? (
                    <TextFieldLabel label={labelText} required={props.required} tooltip={tooltip} />
                ) : (
                    props.label
                )
            }
            slotProps={{
                input: {
                    style: {
                        minHeight: 56,
                        flex: 1,
                        backgroundColor: theme.colors.surface
                    },
                    endAdornment: onClear ? (
                        <IconButton aria-label={t_a11y('clear_input')} onClick={onClear}>
                            <HighlightOff color='inherit' />
                        </IconButton>
                    ) : undefined,

                    ...props.slotProps?.input
                },
                htmlInput: {
                    maxLength: allowedCharacters,
                    ...inputProps
                },
                inputLabel: {
                    shrink: true
                }
            }}
            onBlur={onBlur}
        />
    );
};

export const StyledTextField = styled(TextField)(({ theme, helperText, disabled }) => ({
    [`.${formHelperTextClasses.disabled}`]: {
        color: theme.colors.disabledText
    },
    '& .MuiInputBase-input.Mui-disabled': {
        color: `${theme.colors.disabledText} !important`,
        WebkitTextFillColor: `${theme.colors.disabledText} !important`
    },
    [`& .${formHelperTextClasses.root}`]: {
        color: disabled
            ? theme.colors.disabledText
            : helperText
              ? theme.colors.onSurface
              : theme.colors.outline
    }
}));

export { SMASCHTextField };
