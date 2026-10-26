import { Stack } from '@mui/material';
import { Body1, TitleMedium } from '../../../../../styles';
import { FilledButton } from '../../../../../components';
import { CreatePostCard } from './styles';
import { useBreakpoint, useToggle } from '../../../../../hooks';
import { CreatePostModal } from './CreatePostModal';
import { PostSection } from '../../../../../types/BuildingBlock';
import { useTranslations } from 'next-intl';

type Props = {
    ppDocumentId: string;
    tabId: string;
    bbId: number;
    containerId: number;
    sectionId: number;
    afterCreate: (section: PostSection) => void;
    isPreview: boolean;
};

export const PostBoardCreatePost = ({
    ppDocumentId,
    tabId,
    bbId,
    containerId,
    sectionId,
    afterCreate,
    isPreview
}: Props) => {
    const breakpoint = useBreakpoint();
    const t_bb = useTranslations('buildingblocks');
    const [isCreateModalOpen, toggleCreateModal] = useToggle(false);

    return (
        <>
            <CreatePostCard breakpoint={breakpoint}>
                <Stack gap={1} sx={{ justifyContent: 'center', alignItems: 'center' }}>
                    <TitleMedium component='h3'>{t_bb('modal_post_title')}</TitleMedium>
                    <Body1>{t_bb('post_add_info')}</Body1>
                    <FilledButton
                        label={`+ ${t_bb('post_add_button')}`}
                        onClick={() => toggleCreateModal(true)}
                        disabled={isPreview}
                    />
                </Stack>
            </CreatePostCard>
            {isCreateModalOpen && !isPreview && (
                <CreatePostModal
                    isCreateModalOpen={isCreateModalOpen}
                    toggleCreateModal={toggleCreateModal}
                    ppDocumentId={ppDocumentId}
                    tabId={tabId}
                    bbId={bbId}
                    containerId={containerId}
                    sectionId={sectionId}
                    afterCreate={afterCreate}
                />
            )}
        </>
    );
};
