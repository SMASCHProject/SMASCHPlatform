import { BuildingBlockType, defaultContainerSettings } from '../domain';
import { RBBPostItBoard, RPostIt, RPostItSection } from '../remote';
import { mockLogger } from '../../../tests';
import { mapBBPostItBoard, mapPostIt, mapPostItSection } from './mapBBPostItBoard';

/*
The image url is stored as a relative path and gets the Strapi domain prefixed here. The domain
comes from the environment at module load, so the assertions below look at the relative tail --
what matters is that the path is joined exactly once.
*/

const postIt = (overrides: Partial<RPostIt> = {}) =>
    ({
        id: 1,
        postItText: null,
        imageUrl: null,
        author: null,
        isApproved: null,
        ...overrides
    }) as unknown as RPostIt;

describe('mapPostIt', () => {
    it('maps a text post-it without an image', () => {
        const mapped = mapPostIt(postIt({ postItText: { text: 'Notiz', lang: 'de' } as never }));

        expect(mapped).toMatchObject({
            id: 1,
            postItText: { text: 'Notiz', lang: 'de' },
            imageUrl: undefined,
            isApproved: false
        });
    });

    it.each([
        ['a leading slash', '/uploads/note.png'],
        ['no leading slash', 'uploads/note.png']
    ])('joins the image path with %s exactly once', (_case, imageUrl) => {
        const mapped = mapPostIt(postIt({ imageUrl }));

        expect(mapped.imageUrl?.endsWith('/uploads/note.png')).toBe(true);
        expect(mapped.imageUrl?.match(/\/uploads/g)).toHaveLength(1);
    });

    /*
    Some stored paths start with a literal "undefined/" -- written when the domain was missing at
    upload time. The mapper strips that prefix, otherwise the url would carry it twice over.
    */
    it('strips a stored "undefined/" prefix', () => {
        const mapped = mapPostIt(postIt({ imageUrl: 'undefined/uploads/note.png' }));

        expect(mapped.imageUrl?.includes('undefined/undefined')).toBe(false);
        expect(mapped.imageUrl?.endsWith('/uploads/note.png')).toBe(true);
    });

    it('names an unknown author instead of leaving it empty', () => {
        expect(mapPostIt(postIt()).author).toEqual({ id: 0, username: 'Unknown User' });
    });
});

describe('mapPostItSection', () => {
    it('does not throw when the post-its were not populated', () => {
        const section = { id: 5, sectionTitle: null } as unknown as RPostItSection;

        expect(mapPostItSection(section)).toEqual({
            id: 5,
            sectionTitle: undefined,
            postIts: []
        });
    });
});

describe('mapBBPostItBoard', () => {
    const block = (overrides: Record<string, unknown> = {}) =>
        ({
            id: 9,
            __component: BuildingBlockType.PostItBoard,
            showQrCode: false,
            ...overrides
        }) as unknown as RBBPostItBoard;

    it('drops a board whose container was not populated', () => {
        expect(mapBBPostItBoard(block())).toBeUndefined();
        // // The id is necessary to follow up in production
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ blockId: 9 }),
            expect.any(String)
        );
    });

    it('falls back to the default container settings', () => {
        const mapped = mapBBPostItBoard(
            block({ postItContainer: [{ id: 3, postItSections: [] }] })
        );

        expect(mapped?.postItContainer[0].settings).toEqual(defaultContainerSettings);
    });
});
