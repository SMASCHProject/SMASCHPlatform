import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ROUTES } from '../../../../constants';
import { deleteProtopractice } from '../../../api/protopractices/deleteProtopractice';
import {
    continueProtopractice,
    finishProtopractice,
    updateProtopractice
} from '../../../api/protopractices/updateProtopractice';
import { IconMenu, MenuItem, ModalDialog, SMASCHTextField } from '../../../components';
import { MandatoryInputHint } from '../../../components/inputs';
import { useNavigateTo, useTheme, useToggle } from '../../../hooks';
import { Body1 } from '../../../styles';
import { mapNewTitleToUpdateToBody, Protopractice } from '../../../types/Protopractice';

type Props = {
    protopractice: Protopractice;
};

const ProtopracticeEditMenu = ({ protopractice }: Props) => {
    const t = useTranslations('general');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const t_pp = useTranslations('pp');
    const { colors } = useTheme();
    const navigateTo = useNavigateTo();

    const [isFinishModalOpen, toggleFinishModalOpen] = useToggle();
    const [isContinueModalOpen, toggleContinueModalOpen] = useToggle();
    const [isDeleteModalOpen, toggleDeleteModalOpen] = useToggle();
    const [isEditModalOpen, toggleEditModalOpen] = useToggle();
    const [protopracticeTitle, setProtopracticeTitle] = useState(protopractice.title);

    const { isFinished } = protopractice;

    const items: MenuItem[] = [
        {
            text: t('edit_protopractice'),
            onClick: () => (isFinished ? null : toggleEditModalOpen(true)),
            color: isFinished ? colors.disabled : undefined
        }
    ];

    if (isFinished) {
        items.push({
            text: t_pp('pp_continue_title'),
            onClick: () => toggleContinueModalOpen(true)
        });
    } else if (!isFinished) {
        items.push({
            text: t('finish_protopractice'),
            onClick: () => toggleFinishModalOpen(true)
        });
    }

    items.push({
        text: t('delete_protopractice'),
        onClick: () => toggleDeleteModalOpen(true),
        color: colors.error
    });

    const renderFinishModal = () => {
        const onFinishPP = () =>
            finishProtopractice(protopractice.documentId).then(() => {
                toggleFinishModalOpen(false);
                window.location.reload();
            });

        return (
            <ModalDialog
                title={t('finish_protopractice')}
                onSubmit={onFinishPP}
                onClose={() => toggleFinishModalOpen(false)}
                open={isFinishModalOpen}
                modalContentStyle={{ width: 500 }}
                submitText={t('finish_protopractice')}
            >
                <Body1 my={3}>{t_pp('pp_finish_info')}</Body1>
            </ModalDialog>
        );
    };

    const renderContinueModal = () => {
        const onContinue = () =>
            continueProtopractice(protopractice.documentId).then(() => {
                toggleContinueModalOpen(false);
                window.location.reload();
            });

        return (
            <ModalDialog
                title={t_pp('pp_continue_title')}
                onSubmit={onContinue}
                onClose={() => toggleContinueModalOpen(false)}
                open={isContinueModalOpen}
                modalContentStyle={{ width: 500 }}
                submitText={t_pp('pp_status')}
            >
                <Body1 my={3}>{t_pp('pp_continue_info')}</Body1>
            </ModalDialog>
        );
    };

    const renderDeleteModal = () => {
        const onDelete = () =>
            deleteProtopractice(protopractice.documentId).then(() => {
                toggleDeleteModalOpen(false);
                navigateTo(ROUTES.Protopractices);
            });

        return (
            <ModalDialog
                title={t('delete_protopractice')}
                onSubmit={onDelete}
                onClose={() => toggleDeleteModalOpen(false)}
                open={isDeleteModalOpen}
                modalContentStyle={{ width: 500 }}
                submitText={t('delete_protopractice')}
            >
                <Body1 my={3}>{t_pp('pp_delete_info')}</Body1>
            </ModalDialog>
        );
    };

    const renderEditModal = () => {
        const mappedUpdate = mapNewTitleToUpdateToBody(protopractice, protopracticeTitle);
        const onEdit = () =>
            updateProtopractice(protopractice.documentId, mappedUpdate).then(() => {
                toggleEditModalOpen(false);
                window.location.reload();
            });

        return (
            <ModalDialog
                title={t('edit_protopractice')}
                onSubmit={onEdit}
                onClose={() => toggleEditModalOpen(false)}
                open={isEditModalOpen}
                modalContentStyle={{ width: 500 }}
                isSubmitDisabled={
                    protopracticeTitle.trim().length == 0 ||
                    protopracticeTitle === protopractice.title
                }
                submitText={t('save')}
            >
                <Stack my={3} gap={3}>
                    <SMASCHTextField
                        required
                        label={t_pp('pp_title')}
                        value={protopracticeTitle}
                        onChange={(e) => setProtopracticeTitle(e.target.value)}
                    />
                    <MandatoryInputHint />
                </Stack>
            </ModalDialog>
        );
    };

    return (
        <>
            <IconMenu ariaLabel={t_a11y('protopractice_options')} items={items} itemWidth={250} />
            {renderFinishModal()}
            {renderContinueModal()}
            {renderDeleteModal()}
            {renderEditModal()}
        </>
    );
};
export { ProtopracticeEditMenu };
