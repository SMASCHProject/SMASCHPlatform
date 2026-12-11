import { Autocomplete, FilterOptionsState, createFilterOptions } from '@mui/material';
import { SMASCHChip } from '../buttons';
import { useTheme } from '../../hooks';
import { StyledTextField } from './SMASCHTextField';

import type { JSX } from 'react';

type SMASCHAutocompleteProps<Value = any> = {
    ariaLabel: string;
    options: Value[];
    name: string;
    value: Value[];
    label: string;
    onChange: (key: string, value: Value[]) => void;
    getOptionId: (option: Value) => string;
    getOptionLabel: (option: Value) => string;
    isRequired?: boolean;
    disabled?: boolean;
    specialOptionRenderCondition?: (option: Value) => boolean;
    SpecialOptionComp?: ({ children }: { children: React.ReactNode }) => JSX.Element;
    specialOptionFilterer?: (option: Value, state: FilterOptionsState<Value>) => boolean;
    helperText?: string;
    freeSolo?: boolean;
};

const SMASCHAutocomplete = <Value,>({
    ariaLabel,
    options,
    name,
    value,
    label,
    onChange,
    getOptionId,
    getOptionLabel,
    isRequired = false,
    disabled = false,
    specialOptionRenderCondition,
    specialOptionFilterer,
    SpecialOptionComp,
    helperText,
    freeSolo
}: SMASCHAutocompleteProps<Value>) => {
    const { colors } = useTheme();

    return (
        <Autocomplete
            disabled={disabled}
            multiple
            freeSolo={freeSolo}
            aria-label={ariaLabel}
            options={options}
            onKeyDown={(event) => {
                if (event.key === 'Enter') {
                    event.stopPropagation(); // prevent closing of dialogs
                    event.preventDefault();

                    const input = (event.target as HTMLInputElement).value.trim();
                    if (input && !value.includes(input as any)) {
                        onChange(name, [...value, input as any]);
                    }
                }
            }}
            filterSelectedOptions
            filterOptions={
                // prevent special option from ever being filtered out, if it exists
                SpecialOptionComp
                    ? (options, state) =>
                          options.filter(
                              (option: Value) =>
                                  specialOptionRenderCondition?.(option) ||
                                  specialOptionFilterer?.(option, state)
                          )
                    : createFilterOptions()
            }
            isOptionEqualToValue={(option, value) => getOptionId(option) === getOptionId(value)}
            value={value}
            onChange={(_, value) => {
                onChange(name, value as Value[]);
            }}
            renderTags={(tagValue, getTagProps) => {
                return (
                    tagValue
                        // special option never rendered as chip
                        .filter((tag) => !specialOptionRenderCondition?.(tag))
                        .map((tag, index) => (
                            <SMASCHChip
                                {...getTagProps({ index })}
                                sx={{
                                    my: 4,
                                    mt: 1
                                }}
                                key={index}
                                label={getOptionLabel(tag)}
                                onDelete={() =>
                                    onChange(
                                        name,
                                        tagValue.filter((t) => t !== tag)
                                    )
                                }
                            />
                        ))
                );
            }}
            getOptionLabel={(o) => getOptionLabel(o as Value)}
            renderOption={(props, option) => {
                const isSpecialOption = specialOptionRenderCondition?.(option);
                const index = (props as any)['data-option-index'];
                return (
                    <li
                        {...props}
                        key={getOptionId(option)}
                        style={
                            isSpecialOption && index !== 0
                                ? {
                                      borderTop: `1px solid ${colors.onSurfaceSecondary}`,
                                      paddingTop: '12px'
                                  }
                                : undefined
                        }
                    >
                        {SpecialOptionComp && isSpecialOption ? (
                            <SpecialOptionComp>{getOptionLabel(option)}</SpecialOptionComp>
                        ) : (
                            getOptionLabel(option)
                        )}
                    </li>
                );
            }}
            renderInput={(params) => (
                <StyledTextField
                    required={isRequired}
                    {...params}
                    key={params.id}
                    label={label}
                    helperText={helperText}
                />
            )}
        />
    );
};

export { SMASCHAutocomplete };
