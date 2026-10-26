import { MenuItem, OutlinedSelectProps, SelectChangeEvent } from '@mui/material';
import { useState } from 'react';
import { DropdownSelect } from './styles';

interface Props extends OutlinedSelectProps {
    initialValue: string;
    options: { value: string; displayText: string }[];
    onChangeOption?: (value: string) => void;
    /**
     * Accessible name of the select. Mandatory as with SMASCHAutocomplete, because the select has
     * no visible label and stays unnamed without one (WCAG 4.1.2). This used to be the literal
     * 'dropdown-select', with `labelId` pointing at an element that does not exist -- both
     * dropdowns in the app were literally called "dropdown-select" for screen readers.
     */
    ariaLabel: string;
}

export const Dropdown = ({ options, initialValue, onChangeOption, ariaLabel, ...props }: Props) => {
    const [value, setValue] = useState(initialValue);

    return (
        <>
            <DropdownSelect
                // Not a plain `aria-label`: MUI puts unknown props on the wrapping div, while the
                // element that actually carries `role='combobox'` is one level in. There the
                // attribute is both prohibited and useless -- the combobox stayed unnamed, which
                // is the very thing `ariaLabel` exists to prevent (WCAG 4.1.2).
                SelectDisplayProps={{ 'aria-label': ariaLabel }}
                value={value}
                onChange={(event: SelectChangeEvent<unknown>) => {
                    event.preventDefault();
                    const val = (event as SelectChangeEvent<string>).target.value as string;
                    setValue(val);
                    onChangeOption?.(val);
                }}
                {...props}
            >
                {options.map(({ value, displayText }) => (
                    <MenuItem key={value} value={value}>
                        {displayText}
                    </MenuItem>
                ))}
            </DropdownSelect>
        </>
    );
};
