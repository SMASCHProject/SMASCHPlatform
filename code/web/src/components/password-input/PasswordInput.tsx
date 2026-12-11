'use client';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { IconButton, InputAdornment } from '@mui/material';
import { useTranslations } from 'next-intl';
import { ComponentProps } from 'react';
import { useToggle } from '../../hooks';
import { SMASCHTextField } from '../inputs/SMASCHTextField';

/**
 * Password field with a visibility toggle.
 *
 * Built on SMASCHTextField rather than MUI's TextField: the earlier version supported neither
 * `isValid` nor `errorText`, was therefore useless for any of the forms and went unused
 * everywhere -- instead the toggle sat hand-built in the forms eight times over, every one of
 * them without an accessible name.
 *
 * `aria-pressed` makes the state audible; without it the screen reader announces the same button
 * on the second press as on the first, even though the password is now visible.
 */
type Props = ComponentProps<typeof SMASCHTextField>;

const PasswordInput = ({ slotProps, ...props }: Props) => {
    const t = useTranslations('general');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const [showPassword, toggleShowPassword] = useToggle(false);

    return (
        <SMASCHTextField
            label={t('password')}
            {...props}
            type={showPassword ? 'text' : 'password'}
            slotProps={{
                ...slotProps,
                input: {
                    ...slotProps?.input,
                    endAdornment: (
                        <InputAdornment position='end'>
                            <IconButton
                                aria-label={t_a11y('toggle_password_visibility')}
                                aria-pressed={showPassword}
                                onClick={() => toggleShowPassword()}
                            >
                                {showPassword ? <Visibility /> : <VisibilityOff />}
                            </IconButton>
                        </InputAdornment>
                    )
                }
            }}
        />
    );
};

export { PasswordInput };
