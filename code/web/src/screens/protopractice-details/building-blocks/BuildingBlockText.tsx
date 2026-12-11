import { StackProps } from '@mui/material';
import { useSectionLink, useToggle } from '../../../hooks';
import { BBText } from '../../../types/BuildingBlock';
import { QRCodeModal } from '../qr-code-modal/QRCodeModal';
import { BuildingBlockWrapper } from './styles';
import { BuildingBlockIntroduction } from './components/BuildingBlockIntroduction';

interface Props extends StackProps {
    block: BBText;
}

export const BuildingBlockText = ({ block }: Props) => {
    const [showQrCodeModal, toggleQRCodeModal] = useToggle(false);
    const blockId = 'text_' + block.id;
    const sectionLink = useSectionLink(blockId);

    return (
        <>
            <BuildingBlockWrapper id={blockId}>
                <BuildingBlockIntroduction
                    {...block}
                    openQRCodeModal={() => toggleQRCodeModal(true)}
                />
            </BuildingBlockWrapper>

            <QRCodeModal
                isOpen={showQrCodeModal}
                close={() => toggleQRCodeModal(false)}
                sectionLink={sectionLink}
            />
        </>
    );
};
