import { BuildingBlockType } from '../domain';
import { RBBPostBoard, RPostSection } from '../remote';
import { mockLogger } from '../../../tests';
import { mapBBPostBoard, mapPostSection } from './mapBBPostBoard';

/*
The remote types declare `posts` as required, but they are hand-written and describe what the CMS
is expected to send -- not what it is guaranteed to send. A section whose posts were not populated
used to make `posts.map` throw inside the mapper, and the calling server action turned that into a
generic failure for a request that had actually succeeded.
*/

const section = (overrides: Partial<RPostSection> = {}) =>
    ({
        id: 1000,
        sectionTitle: 'Section 1',
        posts: [],
        ...overrides
    }) as RPostSection;

describe('mapPostSection', () => {
    it('maps an empty section', () => {
        expect(mapPostSection(section())).toEqual({
            id: 1000,
            sectionTitle: 'Section 1',
            posts: []
        });
    });

    it('falls back to undefined for a missing section title', () => {
        expect(mapPostSection(section({ sectionTitle: null })).sectionTitle).toBeUndefined();
    });

    // The cast is the point: this shapes a response that does not honour the declared type.
    it('does not throw when posts were not populated', () => {
        const withoutPosts = { id: 1000, sectionTitle: null } as unknown as RPostSection;

        expect(() => mapPostSection(withoutPosts)).not.toThrow();
        expect(mapPostSection(withoutPosts).posts).toEqual([]);
    });

    it('keeps mapping the posts it is given', () => {
        const mapped = mapPostSection(
            section({
                posts: [{ id: 10, isApproved: true } as unknown as RPostSection['posts'][number]]
            })
        );

        expect(mapped.posts).toHaveLength(1);
        expect(mapped.posts[0]).toMatchObject({ id: 10, isApproved: true });
    });
});

/*
The block itself: an unpopulated postContainer used to be logged and then mapped anyway, so the
next line threw and took the whole tab with it. Dropping the block is what the post-it, meeting
and reflection-question boards do too.
*/
describe('mapBBPostBoard', () => {
    it('drops a post board whose container was not populated', () => {
        const withoutContainer = {
            id: 1,
            __component: BuildingBlockType.PostBoard,
            showQrCode: false
        } as unknown as RBBPostBoard;

        expect(() => mapBBPostBoard(withoutContainer)).not.toThrow();
        expect(mapBBPostBoard(withoutContainer)).toBeUndefined();
        // // The id is necessary to follow up in production
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ blockId: 1 }),
            expect.any(String)
        );
    });

    it('maps a populated post board', () => {
        const board = {
            id: 1,
            __component: BuildingBlockType.PostBoard,
            showQrCode: false,
            postContainer: []
        } as unknown as RBBPostBoard;

        expect(mapBBPostBoard(board)).toMatchObject({ id: 1, postContainer: [] });
    });
});
