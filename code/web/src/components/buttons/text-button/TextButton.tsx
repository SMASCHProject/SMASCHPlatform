'use client';
import { ButtonProps } from '@mui/material';
import { TextButtonWrapper, TextButtonLabel } from './styles';

interface TextButtonProps extends ButtonProps {
    readonly label: string;
    readonly icon?: React.ReactNode;
    readonly themeColor?: string;
}

const TextButton = (props: TextButtonProps) => {
    const { icon, label, themeColor, ...buttonProps } = props;

    return (
        <TextButtonWrapper variant='text' {...buttonProps} themeColor={themeColor}>
            {icon && icon}
            <TextButtonLabel hasIcon={!!icon} isDisabled={props.disabled} themeColor={themeColor}>
                {label}
            </TextButtonLabel>
        </TextButtonWrapper>
    );
};

export { TextButton };
