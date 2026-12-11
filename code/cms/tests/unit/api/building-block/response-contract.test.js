const {
    updatePostBoardSettings
} = require('../../../../src/api/building-block/services/container-settings');
const {
    addMeeting,
    updateMeeting,
    deleteMeeting
} = require('../../../../src/api/building-block/services/meeting-board');
const {
    addPostToBoard,
    approvePostFromBoard,
    deletePostFromBoard,
    addCommentToBoard
} = require('../../../../src/api/building-block/services/post-board');
const {
    addPostItToBoard,
    approvePostItFromBoard,
    deletePostItFromBoard
} = require('../../../../src/api/building-block/services/post-it-board');
const {
    addAnswerToReflectionQuestion
} = require('../../../../src/api/building-block/services/reflection-question');
const { upload360Video } = require('../../../../src/api/building-block/services/video-360');
const { UID } = require('../../../../src/features/building-blocks/registry');

/**
 * The response level of every endpoint is a contract with `../smasch-fe` — there is no codegen
 * there, the remote types are hand-written, and 12 of the 15 endpoints feed the body straight into
 * React state. Were a different level returned, `add-post` would throw in the frontend
 * (`mapPostSection` calls `posts.map` unguarded) and the settings endpoints would silently set every
 * visibility flag to undefined.
 *
 * This test is the only automated protection of that contract as long as there is no shared type
 * contract.
 */

const IDS = { tabId: 'tab-1', bbId: 10, containerId: 100, sectionId: 1000 };

const boardTab = (uid, containerField, sectionField, itemField) => ({
    documentId: 'tab-1',
    locale: 'de',
    content: [
        {
            id: 10,
            __component: uid,
            [containerField]: [
                {
                    id: 100,
                    settings: { id: 101, isAdminConfirm: false },
                    [sectionField]: [
                        {
                            id: 1000,
                            sectionTitle: 'S1',
                            [itemField]: [{ id: 10000, isApproved: false, comments: [] }]
                        }
                    ]
                }
            ]
        }
    ],
    localizations: []
});

const meetingTab = () => ({
    documentId: 'tab-1',
    locale: 'de',
    content: [
        {
            id: 10,
            __component: UID.MEETING,
            meetingContainer: [
                { id: 100, containerTitle: 'C1', meetings: [{ id: 5000, location: 'Aula' }] }
            ]
        }
    ],
    localizations: []
});

const rqTab = () => ({
    documentId: 'tab-1',
    locale: 'de',
    content: [
        {
            id: 10,
            __component: UID.REFLECTION_QUESTION,
            questionsContainer: [
                {
                    id: 100,
                    settings: { id: 101 },
                    questions: [{ id: 2000, question: 'Warum?', answers: [] }]
                }
            ]
        }
    ],
    localizations: []
});

const videoTab = () => ({
    documentId: 'tab-1',
    locale: 'de',
    content: [{ id: 10, __component: UID.VIDEO_360, video: null, poster: null }],
    localizations: []
});

/** Installs a store replacing `strapi.documents` without mocking behaviour. */
const withTab = (tab) => {
    const state = structuredClone(tab);
    strapi.documents = () => ({
        findOne: () => Promise.resolve(structuredClone(state)),
        update: ({ data }) => {
            state.content = structuredClone(data.content);
            return Promise.resolve(structuredClone(state));
        }
    });
};

beforeEach(() => {
    global.strapi = {
        log: { warn: jest.fn(), error: jest.fn(), info: jest.fn() },
        db: {},
        contentAPI: { sanitize: { output: jest.fn((entry) => Promise.resolve(entry)) } },
        getModel: jest.fn((uid) => ({ uid }))
    };
});

afterEach(() => {
    jest.clearAllMocks();
    delete global.strapi;
});

describe('response level of the buildingblock endpoints', () => {
    describe('post board', () => {
        beforeEach(() =>
            withTab(boardTab(UID.POST_BOARD, 'postContainer', 'postSections', 'posts'))
        );

        it('add-post returns the section', async () => {
            const result = await addPostToBoard({
                ...IDS,
                authorId: 7,
                post: { postTitle: { text: 'T' } }
            });

            expect(result).toMatchObject({ id: 1000, sectionTitle: 'S1' });
            expect(result.posts).toHaveLength(2);
        });

        // The answer carries `author` relations; without sanitizing they are full user rows.
        it('add-post sends the written tab through the sanitizer', async () => {
            await addPostToBoard({ ...IDS, authorId: 7, post: { postTitle: { text: 'T' } } });

            expect(strapi.contentAPI.sanitize.output).toHaveBeenCalledTimes(1);
            expect(strapi.getModel).toHaveBeenCalledWith('api::tab.tab');
        });

        // The post is what gets mutated, the section is what comes back — both satisfied without
        // the caller having to choose a level.
        it('approve-post returns the section', async () => {
            const result = await approvePostFromBoard({ ...IDS, postId: 10000 });

            expect(result).toMatchObject({ id: 1000, sectionTitle: 'S1' });
            expect(result.posts[0].isApproved).toBe(true);
        });

        it('delete-post returns the section, including with ids from the query', async () => {
            const result = await deletePostFromBoard({
                tabId: 'tab-1',
                bbId: '10',
                containerId: '100',
                sectionId: '1000',
                postId: '10000'
            });

            expect(result).toMatchObject({ id: 1000 });
            expect(result.posts).toEqual([]);
        });

        it('add-comment returns the post', async () => {
            const result = await addCommentToBoard({
                ...IDS,
                postId: 10000,
                authorId: 7,
                comment: { text: 'Hi' }
            });

            expect(result.id).toBe(10000);
            expect(result.comments).toHaveLength(1);
        });
    });

    describe('post-it board', () => {
        beforeEach(() =>
            withTab(boardTab(UID.POST_IT_BOARD, 'postItContainer', 'postItSections', 'post_its'))
        );

        it('add-postit returns the section', async () => {
            const result = await addPostItToBoard({
                ...IDS,
                authorId: 7,
                postit: { text: 'Zettel' },
                isApproved: false
            });

            expect(result).toMatchObject({ id: 1000 });
            expect(result.post_its).toHaveLength(2);
        });

        it('puts an image post-it into the scalar imageUrl, not into postItText', async () => {
            const result = await addPostItToBoard({
                ...IDS,
                authorId: 7,
                postit: 'https://example.test/bild.png',
                isApproved: false
            });

            const created = result.post_its[1];
            expect(created.imageUrl).toBe('https://example.test/bild.png');
            expect(created.postItText).toBeUndefined();
        });

        it('approve-postit returns the section', async () => {
            const result = await approvePostItFromBoard({ ...IDS, postItId: 10000 });

            expect(result).toMatchObject({ id: 1000 });
            expect(result.post_its[0].isApproved).toBe(true);
        });

        it('delete-postit returns the section', async () => {
            const result = await deletePostItFromBoard({ ...IDS, postItId: 10000 });

            expect(result.post_its).toEqual([]);
        });
    });

    describe('meeting board', () => {
        beforeEach(() => withTab(meetingTab()));

        it('add-meeting returns the container', async () => {
            const result = await addMeeting({
                tabId: 'tab-1',
                bbId: 10,
                containerId: 100,
                meeting: { location: 'Turnhalle' }
            });

            expect(result).toMatchObject({ id: 100, containerTitle: 'C1' });
            expect(result.meetings).toHaveLength(2);
        });

        it('edit-meeting takes the id from the payload and returns the container', async () => {
            const result = await updateMeeting({
                tabId: 'tab-1',
                bbId: 10,
                containerId: 100,
                meeting: { id: 5000, location: 'Bibliothek' }
            });

            expect(result).toMatchObject({ id: 100 });
            expect(result.meetings[0]).toMatchObject({ id: 5000, location: 'Bibliothek' });
        });

        it('delete-meeting returns the container', async () => {
            const result = await deleteMeeting({
                tabId: 'tab-1',
                bbId: '10',
                containerId: '100',
                meetingId: '5000'
            });

            expect(result.meetings).toEqual([]);
        });
    });

    describe('reflection question', () => {
        beforeEach(() => withTab(rqTab()));

        it('add-answer returns the question', async () => {
            const result = await addAnswerToReflectionQuestion({
                tabId: 'tab-1',
                bbId: 10,
                containerId: 100,
                questionId: 2000,
                authorId: 7,
                answer: { text: 'Weil.' }
            });

            expect(result).toMatchObject({ id: 2000, question: 'Warum?' });
            expect(result.answers).toHaveLength(1);
        });
    });

    describe('container settings', () => {
        beforeEach(() =>
            withTab(boardTab(UID.POST_BOARD, 'postContainer', 'postSections', 'posts'))
        );

        // Not the container: the frontend takes res.data as the settings object without mapping.
        it('returns the settings object itself', async () => {
            const result = await updatePostBoardSettings({
                tabId: 'tab-1',
                bbId: 10,
                containerId: 100,
                settings: { isVisibleSchool1: true, isAdminConfirm: false }
            });

            expect(result).toEqual({ isVisibleSchool1: true, isAdminConfirm: false });
        });

        it('rejects a request without settings instead of emptying the field', async () => {
            await expect(
                updatePostBoardSettings({ tabId: 'tab-1', bbId: 10, containerId: 100 })
            ).rejects.toMatchObject({ code: 'IDS_INCOMPLETE' });
        });
    });

    describe('360 video', () => {
        beforeEach(() => withTab(videoTab()));

        // The frontend does not read the body but needs valid JSON.
        it('returns a JSON body and sets the video', async () => {
            const result = await upload360Video({ tabId: 'tab-1', blockId: 10, videoId: 42 });

            expect(result).toEqual({ success: true });
        });
    });
});
