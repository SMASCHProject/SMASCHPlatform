import { Divider, Stack } from '@mui/material';
import { Body1, Body1Bold, H6 } from '../../../../../styles';
import {
    BBContainerSettings,
    BuildingBlockContainerSectionBase
} from '../../../../../types/BuildingBlock';
import { TextButton } from '../../../../../components';
import { Settings, Translate } from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { ContainerSettingsModal } from './BuildingBlockContainerSettingsModal';
import { useToggle } from '../../../../../hooks';
import { ContainerTitleRow } from './styles';
import { ProtopracticePOV } from '../../../../../types/Protopractice';

type BuildingBlockContainerSection = Pick<
    BuildingBlockContainerSectionBase,
    'id' | 'sectionTitle'
> & {
    content: React.ReactNode;
};

interface Props {
    title?: string;
    description?: string;
    settings?: Partial<BBContainerSettings>;
    sections?: BuildingBlockContainerSection[];
    pov: ProtopracticePOV;
    showTitleRow?: boolean;
    updateSettings?: (settings: BBContainerSettings) => void;
    translateContent?: () => void;
}

const BuildingBlockContainerContent = ({
    title,
    description,
    settings,
    sections,
    pov,
    showTitleRow,
    updateSettings,
    translateContent
}: Props) => {
    const t = useTranslations('pp');
    const general_t = useTranslations('general');
    const [showSettingsModal, toggleSettingsModal] = useToggle(false);
    const hasSettings = !!settings;
    const hasTitleRow = showTitleRow || hasSettings || !!title;
    const showSettings =
        hasSettings && (pov === ProtopracticePOV.Admin || pov === ProtopracticePOV.Member);

    const isPreview = pov === ProtopracticePOV.Preview;
    return (
        <>
            <Stack gap={2} flex={1}>
                <Stack>
                    {hasTitleRow && (
                        <ContainerTitleRow hasTitle={!!title} hasSettings={hasSettings}>
                            {title && <H6 component='h3'>{title}</H6>}
                            {showSettings && (
                                <TextButton
                                    icon={<Settings />}
                                    label={t('settings')}
                                    onClick={() => toggleSettingsModal()}
                                />
                            )}
                        </ContainerTitleRow>
                    )}
                    {description && <Body1>{description}</Body1>}
                </Stack>
                {sections?.map(({ sectionTitle, content }, i) => (
                    <Stack key={sectionTitle + i.toString()} gap={2}>
                        {sectionTitle && <Body1Bold>{sectionTitle}</Body1Bold>}
                        {content}
                        {i !== sections.length - 1 && <Divider flexItem orientation='horizontal' />}
                    </Stack>
                ))}
                {translateContent && (
                    <TextButton
                        sx={{ alignSelf: 'end' }}
                        label={general_t('translate')}
                        icon={<Translate />}
                        onClick={translateContent}
                        disabled={pov === ProtopracticePOV.Preview}
                    />
                )}
            </Stack>
            {settings && (
                <ContainerSettingsModal
                    isReadonly={pov !== ProtopracticePOV.Admin}
                    isOpen={showSettingsModal}
                    close={() => toggleSettingsModal(false)}
                    settings={settings}
                    updateSettings={(settings) => updateSettings?.(settings)}
                />
            )}
        </>
    );
};
export { BuildingBlockContainerContent };
