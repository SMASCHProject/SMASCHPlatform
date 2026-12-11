import { rFile } from '../../../tests/fixtures';
import { UploadType } from '../../Upload';
import { BuildingBlockType } from '../domain';
import { RBB360Video } from '../remote';
import { mapBB360Video } from './mapBB360Video';

const block = (overrides: Record<string, unknown> = {}) =>
    ({
        id: 9,
        __component: BuildingBlockType.Video360,
        blockTitle: null,
        blockDescription: null,
        showQrCode: null,
        video: rFile({ mime: 'video/mp4' }),
        poster: null,
        initialPitch: null,
        initialYaw: null,
        autoRotate: null,
        ...overrides
    }) as unknown as RBB360Video;

describe('mapBB360Video', () => {
    it('defaults the viewer settings instead of leaving them undefined', () => {
        const mapped = mapBB360Video(block());

        expect(mapped.initialPitch).toBe(0);
        expect(mapped.initialYaw).toBe(0);
        expect(mapped.autoRotate).toBe(false);
    });

    it('keeps a video and an absent poster', () => {
        const mapped = mapBB360Video(block());

        expect(mapped.video?.type).toBe(UploadType.Video);
        expect(mapped.poster).toBeUndefined();
    });

    /*
    `video` is cast to UploadedMedia<Video> without checking. An image uploaded into the video field
    keeps its Image type at runtime and is handed to the 360 player as if it were a video.
    */
    it('does not verify that the video field holds a video', () => {
        const mapped = mapBB360Video(block({ video: rFile({ mime: 'image/png' }) }));

        expect(mapped.video?.type).toBe(UploadType.Image);
    });
});
