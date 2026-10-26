import { mapRFile, mapRImage } from '../../../api/helpers';
import { UploadedMedia, UploadType } from '../../Upload';
import { BB360Video } from '../domain';
import { RBB360Video } from '../remote';

export const mapBB360Video = (buildingBlock: RBB360Video): BB360Video => {
    const {
        id,
        blockTitle,
        __component,
        blockDescription,
        showQrCode,
        video,
        poster,
        initialPitch,
        initialYaw,
        autoRotate
    } = buildingBlock;

    const mappedVideo = mapRFile(video);

    return {
        id,
        type: __component,
        blockTitle: blockTitle ?? undefined,
        blockDescription: blockDescription ?? undefined,
        showQrCode: !!showQrCode,
        video: mappedVideo as UploadedMedia<UploadType.Video> | undefined,
        poster: mapRImage(poster),
        initialPitch: initialPitch ?? 0,
        initialYaw: initialYaw ?? 0,
        autoRotate: autoRotate ?? false
    };
};
