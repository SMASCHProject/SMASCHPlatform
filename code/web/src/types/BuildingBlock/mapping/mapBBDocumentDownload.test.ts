import { rFile } from '../../../tests/fixtures';
import { UploadType } from '../../Upload';
import { BuildingBlockType } from '../domain';
import { RBBDocumentDownload } from '../remote';
import { mapBBDocumentDownload } from './mapBBDocumentDownload';

const block = (media?: unknown[]) =>
    ({
        id: 9,
        __component: BuildingBlockType.DocumentDownload,
        blockTitle: null,
        blockDescription: null,
        showQrCode: null,
        media
    }) as unknown as RBBDocumentDownload;

describe('mapBBDocumentDownload', () => {
    /*
    isUploadedFile lets documents, images and videos through -- only the upload types that have no
    file behind them (weblink, audio) are dropped. Worth knowing: the block is not documents-only.
    */
    it('keeps documents, images and videos', () => {
        const mapped = mapBBDocumentDownload(
            block([
                rFile({ id: 1, mime: 'application/pdf' }),
                rFile({ id: 2, mime: 'image/png' }),
                rFile({ id: 3, mime: 'video/mp4' })
            ])
        );

        expect(mapped.media.map(({ type }) => type)).toEqual([
            UploadType.Document,
            UploadType.Image,
            UploadType.Video
        ]);
    });

    it('maps an unpopulated media list to an empty one', () => {
        expect(mapBBDocumentDownload(block()).media).toEqual([]);
    });
});
