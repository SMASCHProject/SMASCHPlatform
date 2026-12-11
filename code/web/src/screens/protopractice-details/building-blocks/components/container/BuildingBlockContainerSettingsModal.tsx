import { Center, ModalText, Row } from '../../../../../styles';
import { ModalDialog } from '../../../../../components';
import { BBContainerSettings, defaultContainerSettings } from '../../../../../types/BuildingBlock';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Divider, Stack, Switch } from '@mui/material';

interface Props {
    isOpen: boolean;
    isReadonly: boolean;
    close: () => void;
    settings: Partial<BBContainerSettings>;
    updateSettings: (settings: BBContainerSettings) => void;
}

const ContainerSettingsModal = (props: Props) => {
    const t_dialog = useTranslations('general');
    const bb_t = useTranslations('buildingblocks');

    const initialSettings = props.settings ?? defaultContainerSettings;

    const [settings, setSettings] = useState<Partial<BBContainerSettings>>(initialSettings);

    const onSave = () => {
        const fullSettings = { ...defaultContainerSettings, ...settings };
        if (settings !== initialSettings) props.updateSettings(fullSettings);
        props.close();
    };

    return (
        <ModalDialog
            open={props.isOpen}
            title={bb_t('modal_settings_title')}
            onClose={props.close}
            onSubmit={onSave}
            submitText={t_dialog('save')}
        >
            <Center py={4}>
                <Stack gap={1}>
                    {settings.isVisibleSchool1 !== undefined && (
                        <Row stretch width={'100%'} gap={2}>
                            <ModalText>{bb_t('modal_settings_1')}</ModalText>
                            <Switch
                                disabled={props.isReadonly}
                                checked={settings.isVisibleSchool1}
                                color='secondary'
                                onClick={() =>
                                    setSettings({
                                        ...settings,
                                        isVisibleSchool1: !settings.isVisibleSchool1
                                    })
                                }
                            />
                        </Row>
                    )}
                    {settings.isEditableSchool1 !== undefined && (
                        <Row stretch width={'100%'} gap={2}>
                            <ModalText>{bb_t('modal_settings_2')}</ModalText>
                            <Switch
                                disabled={props.isReadonly}
                                checked={settings.isEditableSchool1}
                                color='secondary'
                                onClick={() =>
                                    setSettings({
                                        ...settings,
                                        isEditableSchool1: !settings.isEditableSchool1
                                    })
                                }
                            />
                        </Row>
                    )}
                    {settings.isVisibleSchool2 !== undefined && (
                        <Row stretch width={'100%'} gap={2}>
                            <ModalText>{bb_t('modal_settings_3')}</ModalText>
                            <Switch
                                disabled={props.isReadonly}
                                checked={settings.isVisibleSchool2}
                                color='secondary'
                                onClick={() =>
                                    setSettings({
                                        ...settings,
                                        isVisibleSchool2: !settings.isVisibleSchool2
                                    })
                                }
                            />
                        </Row>
                    )}
                    {settings.isEditableSchool2 !== undefined && (
                        <Row stretch width={'100%'} gap={2}>
                            <ModalText>{bb_t('modal_settings_4')}</ModalText>
                            <Switch
                                disabled={props.isReadonly}
                                checked={settings.isEditableSchool2}
                                color='secondary'
                                onClick={() =>
                                    setSettings({
                                        ...settings,
                                        isEditableSchool2: !settings.isEditableSchool2
                                    })
                                }
                            />
                        </Row>
                    )}
                    {settings.isAdminConfirm !== undefined && (
                        <>
                            <Divider />
                            <Row stretch width={'100%'} gap={2}>
                                <ModalText>{bb_t('modal_settings_5')}</ModalText>
                                <Switch
                                    disabled={props.isReadonly}
                                    checked={settings.isAdminConfirm}
                                    color='secondary'
                                    onClick={() =>
                                        setSettings({
                                            ...settings,
                                            isAdminConfirm: !settings.isAdminConfirm
                                        })
                                    }
                                />
                            </Row>
                        </>
                    )}
                </Stack>
            </Center>
        </ModalDialog>
    );
};

export { ContainerSettingsModal };
