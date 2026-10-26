'use client';
import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { ContentHeader, FilledButton, NoEntries, PPPreviewCard } from '../../components';
import { useBreakpoint, useToggle } from '../../hooks';
import { Center, H6, WrapContainer } from '../../styles';
import { isCompact, User } from '../../types';
import { ProtopracticeTemplate } from '../../types/ProtopracticeTemplate';
import { PPPreviewIntroduction } from './intro/PPPreviewIntro';
import { BackdropWrapper } from './styles';
import { CreateProtopracticeModal } from '../protopractices-overview/create-modal/CreateProtopracticeModal';
import { Add } from '@mui/icons-material';
import { isPupilAccount } from '../../utils';
import { ErrorScreen, ErrorType } from '../error-screens/ErrorScreen';

interface Props {
    templates: ProtopracticeTemplate[];
    user: User;
}

const PPPreviewOverviewScreen = ({ templates, user }: Props) => {
    const t = useTranslations('pp');
    const breakpoint = useBreakpoint();
    const router = useRouter();
    const [showCreateModal, toggleCreateModal] = useToggle();

    if (isPupilAccount(user)) return <ErrorScreen type={ErrorType.Unauthorized} />;

    return (
        <Stack
            ml={isCompact(breakpoint) ? 2 : 3}
            mr={isCompact(breakpoint) ? 4 : 3}
            gap={2}
            mb={5}
            flex={1}
        >
            <ContentHeader
                title={t('preview')}
                onGoBack={router.back}
                additionalElements={[
                    <FilledButton
                        key='create'
                        label={t('create')}
                        onClick={() => toggleCreateModal()}
                        icon={<Add />}
                    />
                ]}
            />
            <PPPreviewIntroduction />
            <BackdropWrapper gap={1}>
                <H6 component='h2'>{t('preview_example_protopractices')}</H6>
                <WrapContainer gap={1}>
                    {templates.length > 0 ? (
                        templates.map((template, index) => (
                            <PPPreviewCard
                                key={index}
                                identifier={template.identifier}
                                name={template.name}
                                headingLevel={3}
                            />
                        ))
                    ) : (
                        <Center height={300}>
                            <NoEntries justifyContent={'center'} />
                        </Center>
                    )}
                </WrapContainer>
            </BackdropWrapper>
            {showCreateModal && (
                <CreateProtopracticeModal
                    isOpen={showCreateModal}
                    close={toggleCreateModal}
                    user={user}
                    templates={templates}
                />
            )}
        </Stack>
    );
};

export { PPPreviewOverviewScreen };
