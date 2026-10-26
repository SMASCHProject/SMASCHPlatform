'use client';

import CloseIcon from '@mui/icons-material/Close';
import { SnackbarProps, SxProps } from '@mui/material';
import { useTranslations } from 'next-intl';
import React from 'react';
import { useTheme } from '../../hooks';
import { IconButton } from '../buttons';
import { CustomSnackbar } from './styles';

interface SMASCHSnackbarProps extends SnackbarProps {
    isOpen: boolean;
    toggleIsOpen: (isOpen: boolean) => void;
    contentPropsSx?: SxProps;
}

export const SMASCHSnackbar = ({
    isOpen,
    toggleIsOpen,
    contentPropsSx,
    ...snackbarProps
}: SMASCHSnackbarProps) => {
    const theme = useTheme();
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');

    const handleClose = (e: React.SyntheticEvent | Event, reason?: string) => {
        if (reason === 'clickaway') {
            return;
        }
        toggleIsOpen(false);
    };

    const closeButton = (
        <IconButton
            icon={<CloseIcon sx={{ color: theme.colors.onPrimary }} />}
            aria-label={t_a11y('close_notification')}
            onClick={handleClose}
        />
    );

    return (
        <CustomSnackbar
            ContentProps={contentPropsSx ? { sx: contentPropsSx } : {}}
            open={isOpen}
            onClose={handleClose}
            action={closeButton}
            autoHideDuration={5000}
            {...snackbarProps}
        />
    );
};
