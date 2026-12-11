import { ProtopracticeCard } from '../../../components';
import { Stack } from '@mui/material';
import { H6, StretchContainer } from '../../../styles';
import { useTranslations } from 'next-intl';
import { NoEntries } from '../../../components/no-entries/NoEntries';
import { Protopractice } from '../../../types/Protopractice';
import { sortProtopractices } from '../../../utils';

type Props = {
    protopractices: Protopractice[];
};

export const ProtopracticeSection = ({ protopractices }: Props) => {
    const t = useTranslations('general');

    const { currentProtopractices, finishedProtopractices } = sortProtopractices(protopractices);

    return (
        <Stack gap={4}>
            <Stack gap={2}>
                <H6 component='h3'>{t('current_protopractices')}</H6>
                {currentProtopractices.length > 0 ? (
                    <StretchContainer gap={2}>
                        {currentProtopractices.map((protopractice) => (
                            <ProtopracticeCard
                                key={protopractice.documentId}
                                protopractice={protopractice}
                                headingLevel={4}
                            />
                        ))}
                    </StretchContainer>
                ) : (
                    <NoEntries />
                )}
            </Stack>
            <Stack gap={2}>
                <H6 component='h3'>{t('finished_protopractices')}</H6>
                {finishedProtopractices.length > 0 ? (
                    <StretchContainer gap={2}>
                        {finishedProtopractices.map((protopractice) => (
                            <ProtopracticeCard
                                key={protopractice.documentId}
                                protopractice={protopractice}
                                headingLevel={4}
                            />
                        ))}
                    </StretchContainer>
                ) : (
                    <NoEntries />
                )}
            </Stack>
        </Stack>
    );
};
