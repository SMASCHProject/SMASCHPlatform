jest.mock('../../../../src/features/building-blocks/mutateBlock', () => ({
    mutateBlock: jest.fn().mockResolvedValue({})
}));

const { addPostToBoard } = require('../../../../src/api/building-block/services/post-board');
const { mutateBlock } = require('../../../../src/features/building-blocks/mutateBlock');

/*
Comments come through `add-comment` only, which sets the caller as author.
*/

describe('addPostToBoard', () => {
    it('starts a post without comments, whatever the body sends', async () => {
        await addPostToBoard({
            tabId: 'tab-1',
            bbId: '1',
            containerId: '2',
            sectionId: '3',
            authorId: 5,
            post: {
                postTitle: 'x',
                comments: [{ answerText: 'forged', author: { set: [{ id: 1 }] } }]
            }
        });

        const [newPost] = mutateBlock.mock.calls[0][0].op.apply([], null);
        expect(newPost.comments).toEqual([]);
    });
});
