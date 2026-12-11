import { getLogger } from '../../../logger/logger';
import { BBTimeline } from '../domain';
import { RBBTimeline } from '../remote';

const logger = getLogger('mapping');

export const mapBBTimeline = (buildingBlock: RBBTimeline): BBTimeline | undefined => {
    const { id, blockTitle, __component, blockDescription, showQrCode, timelinePoint } =
        buildingBlock;
    if (!timelinePoint || timelinePoint.length === 0) {
        logger.error({ blockId: id }, 'Timeline building block has no points');
        return undefined;
    }
    return {
        id,
        type: __component,
        blockTitle: blockTitle ?? undefined,
        blockDescription: blockDescription ?? undefined,
        timelinePoint: timelinePoint.map(({ id, textLeft, textRight }) => ({
            id,
            textLeft: textLeft ?? '',
            textRight: textRight ?? ''
        })),
        showQrCode: !!showQrCode
    };
};
