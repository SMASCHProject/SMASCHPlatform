import { QrCode } from '@mui/icons-material';
import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { SMASCHMarkdown, TextButton } from '../../../../components';
import { H6Bold } from '../../../../styles';
import { BuildingBlockBase } from '../../../../types/BuildingBlock';
import { BuildingBlockIntroductionContainer } from '../styles';

type Props = Omit<BuildingBlockBase, 'type'> & {
    openQRCodeModal: () => void;
};

const BuildingBlockIntroduction = ({
    blockTitle,
    blockDescription,
    showQrCode,
    openQRCodeModal
}: Props) => {
    const t = useTranslations('pp');
    const hasTitleOrQR = !!blockTitle || showQrCode;
    const hasTitleAndQR = !!blockTitle && showQrCode;
    const hasOnlyQR = !blockTitle && showQrCode;

    return (
        <BuildingBlockIntroductionContainer>
            {hasTitleOrQR && (
                <Stack
                    direction={'row'}
                    alignItems={'center'}
                    justifyContent={
                        hasTitleAndQR ? 'space-between' : hasOnlyQR ? 'flex-end' : 'flex-start'
                    }
                >
                    {blockTitle && <H6Bold component='h2'>{blockTitle}</H6Bold>}
                    {showQrCode && (
                        <TextButton
                            icon={<QrCode />}
                            label={t('show_qr_code')}
                            onClick={openQRCodeModal}
                        />
                    )}
                </Stack>
            )}
            {blockDescription && <SMASCHMarkdown markdownText={blockDescription} />}
        </BuildingBlockIntroductionContainer>
    );
};

export { BuildingBlockIntroduction };
