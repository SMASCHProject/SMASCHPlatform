const {
    UID,
    specOf,
    isEmptyNode,
    blueprintOf
} = require('../../../../src/features/building-blocks/registry');

/*
The shapes below are the ones actually found in the database: the templates carry posts without an
author, without a date and with a `postText` component whose `text` and `lang` are both null. Those
travelled into every copy and showed up in the UI as an empty post by "Unknown User" with an
approve button.
*/

const postFields = specOf(UID.POST_BOARD).fields.postContainer.fields.postSections.fields.posts;
const postItFields = specOf(UID.POST_IT_BOARD).fields.postItContainer.fields.postItSections.fields
    .post_its;

describe('isEmptyNode', () => {
    describe('the shells from the templates', () => {
        it('recognises a post whose postText component is itself empty', () => {
            const shell = {
                id: 3303,
                isApproved: false,
                date: null,
                links: null,
                postText: { id: 9278, text: null, lang: null }
            };

            expect(isEmptyNode(shell, postFields.fields)).toBe(true);
        });

        it('recognises a post that carries nothing but its schema defaults', () => {
            expect(
                isEmptyNode({ id: 3301, isApproved: false, date: null }, postFields.fields)
            ).toBe(true);
        });

        it('treats a missing node as empty', () => {
            expect(isEmptyNode(null, postFields.fields)).toBe(true);
            expect(isEmptyNode(undefined, postFields.fields)).toBe(true);
        });

        // Six shells in the database had is_approved = 1: the shell shows an approve button, so
        // somebody clicked it. A moderation status is not content.
        it('recognises a shell that somebody approved', () => {
            const approvedShell = { id: 2383, isApproved: true, date: null, links: null };

            expect(isEmptyNode(approvedShell, postFields.fields)).toBe(true);
        });
    });

    describe('what must never count as empty', () => {
        it('a post with text', () => {
            const post = {
                id: 3305,
                isApproved: true,
                date: '2026-08-14',
                postTitle: { id: 9297, text: 'Beitrag zum sprechenden Poster', lang: 'DE' },
                postText: { id: 9298, text: 'Das ist der Inhalt', lang: 'DE' }
            };

            expect(isEmptyNode(post, postFields.fields)).toBe(false);
        });

        // 77 posts in the database have text but no author. They show "Unknown User" and must stay.
        it('a post with text but without an author', () => {
            const post = { id: 1, postText: { id: 2, text: 'Inhalt', lang: 'DE' } };

            expect(isEmptyNode(post, postFields.fields)).toBe(false);
        });

        it('a post whose only content is an author', () => {
            expect(isEmptyNode({ id: 1, author: { id: 259 } }, postFields.fields)).toBe(false);
        });

        it('a post whose only content is a link', () => {
            expect(isEmptyNode({ id: 1, links: 'https://example.test' }, postFields.fields)).toBe(
                false
            );
        });

        it('a post whose only content is a media item', () => {
            const post = { id: 1, media: [{ id: 5, url: '/uploads/x.jpg', is360: false }] };

            expect(isEmptyNode(post, postFields.fields)).toBe(false);
        });

        it('a post whose only content is a comment', () => {
            const post = { id: 1, comments: [{ id: 9, answerText: { text: 'Hi', lang: 'DE' } }] };

            expect(isEmptyNode(post, postFields.fields)).toBe(false);
        });

        // The image of a post-it lives in the scalar `imageUrl`, not in a media field.
        it('a post-it whose only content is an image url', () => {
            const postIt = { id: 1, isApproved: false, imageUrl: 'https://example.test/b.png' };

            expect(isEmptyNode(postIt, postItFields.fields)).toBe(false);
        });

        it('a post-it that is genuinely empty', () => {
            expect(
                isEmptyNode({ id: 1, isApproved: false, imageUrl: null }, postItFields.fields)
            ).toBe(true);
        });
    });
});

describe('blueprintOf with empty user content', () => {
    /** A post board as it comes out of a template: one filled post, one shell. */
    const board = (posts) => ({
        id: 5,
        __component: UID.POST_BOARD,
        postContainer: [
            {
                id: 10,
                postSections: [{ id: 20, sectionTitle: 'S1', posts }]
            }
        ]
    });

    const filled = {
        id: 30,
        author: { id: 7 },
        postText: { id: 40, text: 'Inhalt', lang: 'DE' },
        date: '2026-08-14'
    };
    const shell = { id: 31, isApproved: false, date: null, postText: { id: 41, text: null } };

    it('leaves the shell out of the copy', () => {
        const blueprint = blueprintOf(board([shell, filled]));
        const posts = blueprint.postContainer[0].postSections[0].posts;

        expect(posts).toHaveLength(1);
        expect(posts[0].postText.text).toBe('Inhalt');
    });

    it('keeps a section that ends up without any posts', () => {
        const blueprint = blueprintOf(board([shell]));
        const [section] = blueprint.postContainer[0].postSections;

        // The section is editorial structure — it stays, empty.
        expect(section.sectionTitle).toBe('S1');
        expect(section.posts).toEqual([]);
    });

    it('drops empty comments of a post that is kept', () => {
        const post = {
            ...filled,
            comments: [
                { id: 50, answerText: { text: null } },
                { id: 51, author: { id: 8 } }
            ]
        };
        const blueprint = blueprintOf(board([post]));

        expect(blueprint.postContainer[0].postSections[0].posts[0].comments).toHaveLength(1);
    });

    it('keeps an empty question, because a question is a template', () => {
        const block = {
            id: 1,
            __component: UID.REFLECTION_QUESTION,
            questionsContainer: [
                { id: 2, questions: [{ id: 3, question: null, answers: [{ id: 4 }] }] }
            ]
        };

        const [container] = blueprintOf(block).questionsContainer;

        expect(container.questions).toHaveLength(1);
        // The empty answer below it is user content and goes.
        expect(container.questions[0].answers).toEqual([]);
    });
});
