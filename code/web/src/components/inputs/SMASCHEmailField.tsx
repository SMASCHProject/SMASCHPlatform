import { Autocomplete, TextField } from '@mui/material';
import { Dispatch, FocusEvent, SetStateAction, SyntheticEvent, useState } from 'react';
import { SMASCHChip } from '../buttons';
import { useTheme } from '@emotion/react';
import { isEmail } from '../../utils';

interface Props {
    label: string;
    emails: string[];
    setEmails: Dispatch<SetStateAction<string[]>>;
    errorText?: string;
    required?: boolean;
}
export const SMASCHEmailField = ({ label, emails, setEmails, required, errorText }: Props) => {
    const theme = useTheme();
    const [inputValue, setInputValue] = useState('');
    const [error, setError] = useState(false);

    const onChange = (e: SyntheticEvent, value: string[]) => {
        const errorEmail = value.find((email) => !isEmail(email));
        if (errorEmail) {
            setInputValue(errorEmail);
            setError(true);
        } else {
            setError(false);
        }
        setEmails(value.filter((email) => isEmail(email)));
    };

    const onDelete = (value: string) => {
        setEmails(emails.filter((e) => e !== value));
    };

    const onInputChange = (e: SyntheticEvent, newValue: string) => {
        setInputValue(newValue);
    };

    const validateAndAddEmail = (email: string) => {
        if (emails.includes(email) || email === '') {
            setError(false);
            return;
        } else if (!isEmail(email)) {
            setError(true);
            return;
        } else {
            setError(false);
            setEmails((prevEmails) => [...prevEmails, email]);
            setInputValue('');
        }
    };

    const onBlur = (e: FocusEvent<HTMLInputElement, Element>) => {
        validateAndAddEmail(e.currentTarget.value);
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === ' ') {
            e.preventDefault();
            inputValue && validateAndAddEmail(inputValue);
        }
    };

    return (
        <Autocomplete
            multiple
            onChange={onChange}
            disableClearable
            id='tags-filled'
            value={emails}
            freeSolo
            inputValue={inputValue}
            onInputChange={onInputChange}
            options={[]}
            renderTags={(value: readonly string[], getTagProps) =>
                value.map((option: string, index: number) => (
                    <SMASCHChip
                        {...getTagProps({ index })}
                        sx={{
                            backgroundColor: theme.colors.primary,
                            margin: '4px 8px 4px 0px'
                        }}
                        key={index}
                        label={option}
                        onDelete={() => onDelete(option)}
                    />
                ))
            }
            renderInput={(params) => (
                // MUI TextField because SMASCHTextField has specific validation rules, which are not compatible with this component's use case
                <TextField
                    required={required}
                    helperText={error ? errorText : undefined}
                    error={error}
                    onKeyDown={onKeyDown}
                    onBlur={onBlur}
                    label={label}
                    {...params}
                />
            )}
        />
    );
};
