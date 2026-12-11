'use client';
import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { ContentHeader, FilledButton, NoEntries, ProtopracticeCard } from '../../components';
import { useBreakpoint, useToggle } from '../../hooks';
import { Center, H6, StretchContainer } from '../../styles';
import { isCompact, User } from '../../types';
import { Protopractice } from '../../types/Protopractice';
import { ProtopracticeTemplate } from '../../types/ProtopracticeTemplate';
import { isPupilAccount, sortProtopractices } from '../../utils';
import { ProtopracticesIntroduction } from './intro/ProtopracticesIntroduction';
import { BackdropWrapper } from './styles';
import { Add } from '@mui/icons-material';
import { CreateProtopracticeModal } from './create-modal/CreateProtopracticeModal';
import { ErrorScreen, ErrorType } from '../error-screens/ErrorScreen';

interface Props {
    protopractices: Protopractice[];
    otherProtopractices: Protopractice[];
    templates: ProtopracticeTemplate[];
    user: User;
}

const ProtopracticesOverviewScreen = ({
    protopractices,
    otherProtopractices,
    templates,
    user
}: Props) => {
    const t = useTranslations('pp');
    const t_general = useTranslations('general');
    const breakpoint = useBreakpoint();
    const router = useRouter();
    const [showCreateModal, toggleCreateModal] = useToggle();

    const { currentProtopractices, finishedProtopractices } = sortProtopractices(protopractices);

    if (isPupilAccount(user)) {
        if (currentProtopractices.length === 0) return <NoEntries />;
        // Pupil Accounts should only have 1 protopractice but just in case
        const sortedPP = currentProtopractices.sort((pp1, pp2) =>
            pp1.createdAt < pp2.createdAt ? 1 : -1
        );
        router.push(`/protopractices/${sortedPP[0].documentId}`);
        return <ErrorScreen type={ErrorType.Unauthorized} />;
    }

    const renderProtopractices = (entries: Protopractice[]) => (
        <StretchContainer gap={2}>
            {entries.length > 0 ? (
                entries.map((protopractice) => (
                    <ProtopracticeCard
                        key={protopractice.documentId}
                        protopractice={protopractice}
                        headingLevel={3}
                    />
                ))
            ) : (
                <Center height={300}>
                    <NoEntries justifyContent={'center'} />
                </Center>
            )}
        </StretchContainer>
    );

    return (
        <Stack
            ml={isCompact(breakpoint) ? 2 : 3}
            mr={isCompact(breakpoint) ? 4 : 3}
            gap={2}
            mb={5}
            flex={1}
        >
            <ContentHeader
                title={t_general('my_protopractices')}
                hasBackButton={true}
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
            <ProtopracticesIntroduction />
            <BackdropWrapper gap={2}>
                <Stack gap={1}>
                    <H6 component='h2'>{t_general('current_protopractices')}</H6>
                    {renderProtopractices(currentProtopractices)}
                </Stack>
                <Stack gap={1}>
                    <H6 component='h2'>{t_general('finished_protopractices')}</H6>
                    {renderProtopractices(finishedProtopractices)}
                </Stack>
                {otherProtopractices.length != 0 && (
                    <Stack gap={1}>
                        <H6 component='h2'>{t_general('all_protopractices')}</H6>
                        {renderProtopractices(otherProtopractices)}
                    </Stack>
                )}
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

export { ProtopracticesOverviewScreen };
