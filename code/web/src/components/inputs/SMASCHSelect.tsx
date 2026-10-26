'use client';
import { MenuItem, TextField, TextFieldProps, Typography } from '@mui/material';
import { TextFieldLabel } from './TextFieldLabel';
import { useTranslations } from 'next-intl';

export interface Option {
    value: string | number;
    displayText: string;
}

type Props = TextFieldProps & {
    labelText?: string;
    options: Option[];
    tooltip?: string;
};

const SMASCHSelect = ({ labelText, options, required, tooltip, ...props }: Props) => {
    const t = useTranslations('general');
    return (
        <TextField
            select
            // TextFieldLabel renders the visual asterisk; keep MUI from adding a second one, but
            // still expose the required state to assistive tech via aria-required on the control.
            required={false}
            label={
                <TextFieldLabel
                    label={labelText ?? t('select_placeholder')}
                    required={required}
                    tooltip={tooltip}
                />
            }
            {...props}
            slotProps={{
                ...props.slotProps,
                select: {
                    ...props.slotProps?.select,
                    // aria-* on the role="combobox" display element must go through
                    // SelectDisplayProps -- MUI drops it if set directly on the Select.
                    SelectDisplayProps: {
                        'aria-required': required ? true : undefined,
                        ...(props.slotProps?.select as { SelectDisplayProps?: React.HTMLAttributes<HTMLDivElement> })
                            ?.SelectDisplayProps
                    }
                }
            }}
        >
            {options.map(({ value, displayText }) => (
                <MenuItem key={value} value={value}>
                    <Typography>{displayText}</Typography>
                </MenuItem>
            ))}
        </TextField>
    );
};

export { SMASCHSelect };
