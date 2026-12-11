const {
    toId,
    resolveAddress,
    alignLocalizations
} = require('../../../../src/features/building-blocks/locate');
const ops = require('../../../../src/features/building-blocks/ops');
const { applyOp } = require('../../../../src/features/building-blocks/refold');
const { UID, specOf } = require('../../../../src/features/building-blocks/registry');

const MARKDOWN = UID.MARKDOWN;
const RQ = UID.REFLECTION_QUESTION;
const BOARD = UID.POST_BOARD;

/** A post board with one container, one section and two posts. */
const board = (ids) => ({
    id: ids.block,
    __component: BOARD,
    isTogether: false,
    postContainer: [
        {
            id: ids.container,
            postSections: [
                {
                    id: ids.section,
                    sectionTitle: 'S1',
                    posts: [
                        { id: ids.post, isApproved: false, links: 'a' },
                        { id: ids.post + 1, isApproved: false }
                    ]
                }
            ]
        }
    ]
});

/**
 * The locale-drift case: the board sits at a different position in every locale, and in `pl` it is
 * missing entirely.
 */
const driftedTab = () => ({
    documentId: 'tab-1',
    locale: 'de',
    content: [
        { id: 1, __component: MARKDOWN },
        board({ block: 10, container: 100, section: 1000, post: 10000 }),
        { id: 2, __component: RQ }
    ],
    localizations: [
        {
            locale: 'en',
            content: [
                { id: 3, __component: MARKDOWN },
                { id: 4, __component: MARKDOWN },
                board({ block: 20, container: 200, section: 2000, post: 20000 }),
                { id: 5, __component: RQ }
            ]
        },
        {
            locale: 'pl',
            content: [
                { id: 6, __component: MARKDOWN },
                { id: 7, __component: RQ }
            ]
        }
    ]
});

const addressFor = (tab, ids, needsItem = false) =>
    resolveAddress({ tab, block: 'bb-post-board', into: 'posts', ids, needsItem });

describe('toId', () => {
    it.each([
        [5, 5],
        ['5', 5],
        [' 5 ', 5]
    ])('normalises %p to %p', (raw, expected) => {
        expect(toId(raw, 'postId')).toBe(expected);
    });

    it.each([undefined, null, ''])('reports %p as a missing value', (raw) => {
        expect(() => toId(raw, 'postId')).toThrow(/MISSING_postId/);
    });

    it.each(['abc', '5x', 5.5, NaN])('rejects %p as invalid', (raw) => {
        expect(() => toId(raw, 'postId')).toThrow(/INVALID_postId/);
    });
});

describe('resolveAddress', () => {
    // The bug from bb-pb-approve-post.js: the lookup used parseInt, the comparison further down the
    // raw string. The write went through, the response was a 500.
    it('treats string ids identically to numbers', () => {
        const tab = driftedTab();
        const numeric = addressFor(tab, { bbId: 10, containerId: 100, sectionId: 1000 });
        const stringly = addressFor(tab, { bbId: '10', containerId: '100', sectionId: '1000' });

        expect(stringly).toEqual(numeric);
    });

    it("resolves the path to the field's owner", () => {
        const address = addressFor(driftedTab(), {
            bbId: 10,
            containerId: 100,
            sectionId: 1000
        });

        expect(address).toMatchObject({
            uid: BOARD,
            blockIndex: 1,
            blockOrdinal: 0,
            fieldName: 'posts',
            ownerLevel: 'postSections',
            itemIndex: null,
            hops: [
                { field: 'postContainer', index: 0 },
                { field: 'postSections', index: 0 }
            ]
        });
    });

    it('counts the ordinal among several blocks of the same type', () => {
        const tab = driftedTab();
        tab.content.splice(1, 0, board({ block: 9, container: 90, section: 900, post: 9000 }));

        const first = addressFor(tab, { bbId: 9, containerId: 90, sectionId: 900 });
        const second = addressFor(tab, { bbId: 10, containerId: 100, sectionId: 1000 });

        expect(first).toMatchObject({ blockIndex: 1, blockOrdinal: 0 });
        expect(second).toMatchObject({ blockIndex: 2, blockOrdinal: 1 });
    });

    it('resolves the addressed item when the operation needs one', () => {
        const address = addressFor(
            driftedTab(),
            { bbId: 10, containerId: 100, sectionId: 1000, postId: '10001' },
            true
        );

        expect(address.itemIndex).toBe(1);
    });

    it('reports a missing id before anything happens', () => {
        expect(() => addressFor(driftedTab(), { bbId: 10, containerId: 100 })).toThrow(
            /MISSING_sectionId/
        );
    });

    it('reports an unknown block as not found', () => {
        expect(() => addressFor(driftedTab(), { bbId: 999 })).toThrow(/NO_BLOCK_WITH_ID_999/);
    });

    // A block with that id exists, but it is a markdown block.
    it('does not accept an id pointing at a different block type', () => {
        expect(() => addressFor(driftedTab(), { bbId: 1 })).toThrow(/NO_BLOCK_WITH_ID_1/);
    });

    it('reports an unknown container as not found', () => {
        expect(() => addressFor(driftedTab(), { bbId: 10, containerId: 777 })).toThrow(
            /NO_postContainer_WITH_ID_777/
        );
    });
});

describe('alignLocalizations', () => {
    // This is the crux: the position differs, the block is the same nonetheless.
    it('finds the block by its ordinal rather than by position', () => {
        const tab = driftedTab();
        const address = addressFor(tab, { bbId: 10, containerId: 100, sectionId: 1000 });

        const { aligned } = alignLocalizations({ tab, address });

        expect(aligned).toHaveLength(1);
        expect(aligned[0]).toMatchObject({ locale: 'en', blockIndex: 2 });
    });

    it('reports a locale without this block instead of confusing it', () => {
        const tab = driftedTab();
        const address = addressFor(tab, { bbId: 10, containerId: 100, sectionId: 1000 });

        const { skipped } = alignLocalizations({ tab, address });

        expect(skipped).toEqual([{ locale: 'pl', reason: 'BLOCK_MISSING' }]);
    });

    // The actual regression: the old implementation filtered the locale list and then wrote it
    // using the unfiltered index. Locale 3 received locale 2's block — content in the wrong
    // language — or an undefined in its dynamic zone.
    it("assigns no locale another locale's block", () => {
        const tab = driftedTab();
        const address = addressFor(tab, { bbId: 10, containerId: 100, sectionId: 1000 });

        const { aligned } = alignLocalizations({ tab, address });

        for (const entry of aligned) {
            const localized = entry.content[entry.blockIndex];

            expect(localized.__component).toBe(BOARD);
            // Every locale keeps its own component ids.
            expect(localized.id).toBe(20);
        }
    });

    it('reports a locale whose path inside the block is missing', () => {
        const tab = driftedTab();
        tab.localizations[0].content[2].postContainer = [];
        const address = addressFor(tab, { bbId: 10, containerId: 100, sectionId: 1000 });

        expect(alignLocalizations({ tab, address }).skipped).toEqual([
            { locale: 'en', reason: 'PATH_MISSING' },
            { locale: 'pl', reason: 'BLOCK_MISSING' }
        ]);
    });

    it('reports a locale whose addressed item is missing', () => {
        const tab = driftedTab();
        tab.localizations[0].content[2].postContainer[0].postSections[0].posts = [{ id: 20000 }];
        const address = addressFor(
            tab,
            { bbId: 10, containerId: 100, sectionId: 1000, postId: 10001 },
            true
        );

        expect(alignLocalizations({ tab, address }).skipped).toContainEqual({
            locale: 'en',
            reason: 'ITEM_MISSING'
        });
    });

    it('copes without localizations', () => {
        const tab = { ...driftedTab(), localizations: undefined };
        const address = addressFor(tab, { bbId: 10, containerId: 100, sectionId: 1000 });

        expect(alignLocalizations({ tab, address })).toEqual({ aligned: [], skipped: [] });
    });
});

describe('applyOp', () => {
    const spec = specOf(BOARD);
    const setup = (opts = {}) => {
        const tab = driftedTab();
        const address = addressFor(
            tab,
            { bbId: 10, containerId: 100, sectionId: 1000, postId: 10000 },
            Boolean(opts.needsItem)
        );
        return { tab, address };
    };
    const postsOf = (content, blockIndex = 1) =>
        content[blockIndex].postContainer[0].postSections[0].posts;

    it('appends an item without altering the input', () => {
        const { tab, address } = setup();
        const before = JSON.stringify(tab.content);

        const content = applyOp({
            content: tab.content,
            blockIndex: address.blockIndex,
            address,
            op: ops.append({ isApproved: true }),
            spec
        });

        expect(postsOf(content)).toHaveLength(3);
        expect(JSON.stringify(tab.content)).toBe(before);
    });

    it('patches the addressed item and keeps its id', () => {
        const { tab, address } = setup({ needsItem: true });

        const content = applyOp({
            content: tab.content,
            blockIndex: address.blockIndex,
            address,
            // A patch trying to overwrite the id must not lose it: Strapi would otherwise create a
            // new component and orphan the old one.
            op: ops.patch({ isApproved: true, id: 999 }),
            spec
        });

        expect(postsOf(content)[0]).toMatchObject({ id: 10000, isApproved: true });
        expect(postsOf(content)[1].isApproved).toBe(false);
    });

    it('removes the addressed item', () => {
        const { tab, address } = setup({ needsItem: true });

        const content = applyOp({
            content: tab.content,
            blockIndex: address.blockIndex,
            address,
            op: ops.remove(),
            spec
        });

        expect(postsOf(content).map((p) => p.id)).toEqual([10001]);
    });

    it("leaves the tab's other blocks untouched", () => {
        const { tab, address } = setup();

        const content = applyOp({
            content: tab.content,
            blockIndex: address.blockIndex,
            address,
            op: ops.append({ isApproved: true }),
            spec
        });

        expect(content[0]).toBe(tab.content[0]);
        expect(content[2]).toBe(tab.content[2]);
    });

    it('derives isTogether from the number of containers', () => {
        const { tab, address } = setup();

        const content = applyOp({
            content: tab.content,
            blockIndex: address.blockIndex,
            address,
            op: ops.append({ isApproved: true }),
            spec
        });

        expect(content[1].isTogether).toBe(true);
    });

    it('sets a field that is not a list', () => {
        const tab = driftedTab();
        const address = resolveAddress({
            tab,
            block: 'bb-post-board',
            into: 'settings',
            ids: { bbId: 10, containerId: 100 },
            needsItem: false
        });

        const content = applyOp({
            content: tab.content,
            blockIndex: address.blockIndex,
            address,
            op: ops.set({ isAdminConfirm: true }),
            spec
        });

        expect(content[1].postContainer[0].settings).toEqual({ isAdminConfirm: true });
    });

    it("applies the same operation to a localization using that locale's own blockIndex", () => {
        const { tab, address } = setup();
        const [en] = alignLocalizations({ tab, address }).aligned;

        const content = applyOp({
            content: en.content,
            blockIndex: en.blockIndex,
            address,
            op: ops.append({ isApproved: true }),
            spec
        });

        expect(postsOf(content, en.blockIndex)).toHaveLength(3);
        // The English locale keeps its own ids.
        expect(content[en.blockIndex].id).toBe(20);
    });
});
