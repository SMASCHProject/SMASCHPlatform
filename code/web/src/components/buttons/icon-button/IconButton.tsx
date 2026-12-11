'use client';
import { BoxProps, ButtonProps } from '@mui/material';
import { StyledIconButton } from './styles';

interface Props extends ButtonProps {
    readonly icon: React.ReactNode;
}

const IconButton = (props: Props) => {
    const { icon, ...buttonProps } = props;

    return <StyledIconButton {...buttonProps}>{icon}</StyledIconButton>;
};

export { IconButton };
