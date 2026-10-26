'use client';
import { ButtonProps } from '@mui/material';
import { FilledButtonWrapper, FilledButtonLabel } from './styles';

interface FilledButtonProps extends ButtonProps {
    readonly label: string;
    readonly icon?: React.ReactNode;
    readonly isBig?: boolean;
}

const FilledButton = (props: FilledButtonProps) => {
    const { icon, label, isBig, ...buttonProps } = props;
    return (
        <FilledButtonWrapper isBig={isBig} variant={'contained'} {...buttonProps}>
            {icon && icon}
            <FilledButtonLabel hasIcon={!!icon} isDisabled={props.disabled}>
                {label}
            </FilledButtonLabel>
        </FilledButtonWrapper>
    );
};

export { FilledButton };
