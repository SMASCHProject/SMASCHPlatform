import { BBText } from '../domain';
import { RBBText } from '../remote';

export const mapBBText = (buildingBlock: RBBText): BBText => {
    const { id, blockTitle, __component, blockDescription, showQrCode } = buildingBlock;
    return {
        id,
        type: __component,
        blockTitle: blockTitle ?? undefined,
        blockDescription: blockDescription ?? undefined,
        showQrCode: !!showQrCode
    };
};
