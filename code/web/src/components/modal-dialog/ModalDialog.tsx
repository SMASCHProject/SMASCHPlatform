'use client';
import { ModalProps, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { CSSProperties, ReactNode, useId } from 'react';
import { FilledButton, OutlinedButton } from '../buttons';
import { EllipsedHeadline, ModalContainer, ModalContent } from './styles';

interface ModalDialogProps extends ModalProps {
    title: string;
    cancelText?: string;
    submitText?: string;
    isSubmitDisabled?: boolean;
    hideCancel?: boolean;
    modalContentStyle?: CSSProperties;
    submitIcon?: ReactNode;
    onClose: () => void;
    onSubmit: () => void;
}

const ModalDialog = ({
    title,
    submitText,
    cancelText,
    isSubmitDisabled,
    onClose,
    onSubmit,
    submitIcon,
    modalContentStyle,
    children,
    hideCancel,
    ...props
}: ModalDialogProps) => {
    const t = useTranslations('general');
    const titleId = useId();

    return (
        <ModalContainer
            onClose={onClose}
            // prevents click propagation on backdrop click
            onClick={(e) => e.stopPropagation()}
            {...props}
        >
            <ModalContent
                role='dialog'
                aria-modal='true'
                aria-labelledby={titleId}
                style={modalContentStyle}
            >
                <EllipsedHeadline id={titleId} component='h2'>
                    {title}
                </EllipsedHeadline>
                {children}
                <Stack
                    justifyContent={hideCancel ? 'center' : 'space-between'}
                    flexDirection='row'
                    alignItems='center'
                >
                    {hideCancel ? null : (
                        <OutlinedButton
                            label={cancelText ?? t('cancel')}
                            onClick={(e) => {
                                e.stopPropagation();
                                onClose();
                            }}
                        />
                    )}
                    <FilledButton
                        icon={submitIcon}
                        label={submitText ?? t('ok')}
                        onClick={(e) => {
                            e.stopPropagation();
                            onSubmit();
                        }}
                        disabled={isSubmitDisabled}
                    />
                </Stack>
            </ModalContent>
        </ModalContainer>
    );
};

export { ModalDialog };
export type { ModalDialogProps };
