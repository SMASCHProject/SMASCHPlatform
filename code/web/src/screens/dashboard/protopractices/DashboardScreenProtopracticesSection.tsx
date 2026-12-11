import { Protopractice } from '../../../types/Protopractice';
import { NoEntries, ProtopracticeCard } from '../../../components';
import { Body2, Center, StretchContainer } from '../../../styles';
import { useTranslations } from 'next-intl';

interface Props {
    protopractices: Protopractice[];
}

const DashboardScreenProtopracticesSection = ({ protopractices }: Props) => {
    const t = useTranslations('dashboard');

    return protopractices.length > 0 ? (
        <StretchContainer gap={2}>
            {protopractices.map((protopractice, index) => (
                // The section has no heading of its own, so the cards sit directly below the
                // dashboard's page title.
                <ProtopracticeCard key={index} protopractice={protopractice} headingLevel={2} />
            ))}
        </StretchContainer>
    ) : (
        <Center gap={2} bgcolor={'white'} borderRadius={0.5} py={3}>
            <NoEntries />
            <Body2>{t('no_pp_text')}</Body2>
        </Center>
    );
};

export { DashboardScreenProtopracticesSection };
