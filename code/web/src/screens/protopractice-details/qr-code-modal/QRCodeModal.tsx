import QRCode from 'react-qr-code';
import { Center } from '../../../styles';
import { ModalDialog } from '../../../components';
import { useBreakpoint } from '../../../hooks';
import { getBreakpointValue } from '../../../types';

interface Props {
    isOpen: boolean;
    close: () => void;
    sectionLink: string;
}

const QRCodeModal = ({ isOpen, close, sectionLink }: Props) => {
    const breakpoint = useBreakpoint();
    return (
        <ModalDialog hideCancel open={isOpen} title={'QR Code'} onClose={close} onSubmit={close}>
            <Center
                px={getBreakpointValue(breakpoint, 0, 3, 8)}
                py={getBreakpointValue(breakpoint, 3, 5, 8)}
            >
                <QRCode
                    size={getBreakpointValue(breakpoint, 120, 200, 256)}
                    style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
                    value={sectionLink}
                />
            </Center>
        </ModalDialog>
    );
};

export { QRCodeModal };
