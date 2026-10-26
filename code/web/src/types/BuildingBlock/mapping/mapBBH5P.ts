import { BBH5P } from '../domain/bb-h5p';
import { RBBH5P } from '../remote/bb-h5p';

export const mapBBH5P = (buildingBlock: RBBH5P): BBH5P => {
    const { id, blockTitle, __component, blockDescription, showQrCode, subtitle, content } =
        buildingBlock;
    return {
        id,
        type: __component,
        blockTitle: blockTitle ?? undefined,
        blockDescription: blockDescription ?? undefined,
        showQrCode: !!showQrCode,
        subtitle: subtitle ?? undefined,
        content: content ?? undefined
    };
};
