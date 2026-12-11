import { rFile } from '../../../tests/fixtures';
import { UploadType } from '../../Upload';
import { BuildingBlockType } from '../domain';
import { RBBMedia } from '../remote';
import { mapBBMedia } from './mapBBMedia';

const block = (media?: unknown) =>
    ({
        id: 9,
        __component: BuildingBlockType.Media,
        blockTitle: null,
        blockDescription: null,
        subtitle: null,
        showQrCode: null,
        media
    }) as unknown as RBBMedia;

describe('mapBBMedia', () => {
    // The CMS field is single-or-many depending on the component, so both shapes arrive here.
    it('accepts a single upload as well as a list', () => {
        expect(mapBBMedia(block(rFile({ id: 1, mime: 'image/png' }))).media).toHaveLength(1);
        expect(
            mapBBMedia(
                block([rFile({ id: 1, mime: 'image/png' }), rFile({ id: 2, mime: 'video/mp4' })])
            ).media
        ).toHaveLength(2);
    });

    // The block can only display images and videos -- a document uploaded here disappears.
    it('drops a document', () => {
        const mapped = mapBBMedia(
            block([rFile({ id: 1, mime: 'image/png' }), rFile({ id: 2, mime: 'application/pdf' })])
        );

        expect(mapped.media.map(({ type }) => type)).toEqual([UploadType.Image]);
    });

    it('maps an absent upload to an empty list', () => {
        expect(mapBBMedia(block()).media).toEqual([]);
    });
});
