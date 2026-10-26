import { Close } from '@mui/icons-material';
import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { updateOwnProfile } from '../../../api/users';
import { AppLogo, FilledButton, IconButton } from '../../../components';
import { useToggle } from '../../../hooks';
import { Body1, H4, Row } from '../../../styles';
import { Admin, SchoolMember } from '../../../types';
import { isPupilAccount } from '../../../utils';
import { ModalContainer, ModalContent } from './styles';

type Props = {
    user: SchoolMember | Admin;
    openEditModal: () => void;
};

const WelcomeModal = ({ user, openEditModal }: Props) => {
    const t = useTranslations('register_login');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const [showModal, setShowModal] = useToggle(!user.hasSeenWelcome);
    const titleId = useId();

    if (isPupilAccount(user)) return null;

    const onClose = () => {
        updateOwnProfile({ hasSeenWelcome: true });
        setShowModal(false);
    };

    const onConfirm = () => {
        onClose();
        setShowModal(false);
        openEditModal();
    };

    if (!showModal) return null;

    return (
        <ModalContainer onClose={onClose} open={showModal} onClick={(e) => e.stopPropagation()}>
            <ModalContent role='dialog' aria-modal='true' aria-labelledby={titleId}>
                <IconButton
                    aria-label={t_a11y('close_dialog')}
                    onClick={onClose}
                    icon={<Close />}
                    sx={{ alignSelf: 'flex-end', margin: 1 }}
                />
                <Stack px={8} pt={1} pb={7} gap={6}>
                    <Row gap={2}>
                        <AppLogo style={{ marginLeft: 2 }} />{' '}
                        <H4 id={titleId} component='h2'>
                            {t('welcome')}
                        </H4>
                    </Row>
                    <Body1>{t('welcome_text')}</Body1>
                    <FilledButton label={t('start_button')} onClick={onConfirm} />
                </Stack>
            </ModalContent>
        </ModalContainer>
    );
};

export { WelcomeModal };
