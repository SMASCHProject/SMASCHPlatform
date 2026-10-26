import { mapRFile, mapRFiles } from '../../../api/helpers';
import { filterOnlyImagesAndVideos, removeEmptyValues } from '../../../utils';
import { BBMedia } from '../domain';
import { RBBMedia } from '../remote';

export const mapBBMedia = (buildingBlock: RBBMedia): BBMedia => {
    const { id, blockTitle, __component, blockDescription, showQrCode, subtitle, media } =
        buildingBlock;

    const formattedMedia = Array.isArray(media)
        ? mapRFiles(media)
        : removeEmptyValues([mapRFile(media)]);

    return {
        id,
        type: __component,
        blockTitle: blockTitle ?? undefined,
        blockDescription: blockDescription ?? undefined,
        showQrCode: !!showQrCode,
        subtitle: subtitle ?? undefined,
        media: filterOnlyImagesAndVideos(formattedMedia)
    };
};
