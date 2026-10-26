jest.mock('../../../../src/api/building-block/services/post-board', () => ({
    addPostToBoard: jest.fn((args) => Promise.resolve(args)),
    approvePostFromBoard: jest.fn(),
    deletePostFromBoard: jest.fn(),
    addCommentToBoard: jest.fn((args) => Promise.resolve(args))
}));
jest.mock('../../../../src/api/building-block/services/post-it-board', () => ({
    addPostItToBoard: jest.fn((args) => Promise.resolve(args)),
    approvePostItFromBoard: jest.fn(),
    deletePostItFromBoard: jest.fn()
}));
jest.mock('../../../../src/api/building-block/services/reflection-question', () => ({
    addAnswerToReflectionQuestion: jest.fn((args) => Promise.resolve(args))
}));
jest.mock('../../../../src/api/building-block/services/meeting-board', () => ({
    addMeeting: jest.fn(),
    updateMeeting: jest.fn(),
    deleteMeeting: jest.fn()
}));
jest.mock('../../../../src/api/building-block/services/container-settings', () => ({
    updatePostBoardSettings: jest.fn(),
    updatePostItSettings: jest.fn(),
    updateReflectionQuestionSettings: jest.fn()
}));
jest.mock('../../../../src/api/building-block/services/video-360', () => ({
    upload360Video: jest.fn()
}));

const controller = require('../../../../src/api/building-block/controllers/building-block');
const {
    addPostToBoard,
    addCommentToBoard
} = require('../../../../src/api/building-block/services/post-board');
const { addPostItToBoard } = require('../../../../src/api/building-block/services/post-it-board');
const {
    addAnswerToReflectionQuestion
} = require('../../../../src/api/building-block/services/reflection-question');

/*
 * The services persist `authorId` verbatim. Until 2026-09-18 the controllers handed them the
 * request body as-is, so any participant of a protopractice could post, comment or answer under
 * a colleague's id. The author has to be the caller, whatever the body says.
 */

const CALLER_ID = 7;
const SPOOFED_ID = 99;

const makeCtx = (body) => ({
    state: { user: { id: CALLER_ID } },
    request: { body },
    send: jest.fn(),
    throw: jest.fn((status, message) => {
        throw new Error(`${status}: ${message}`);
    })
});

describe('building-block controller: author is the caller', () => {
    const cases = [
        ['postPost', addPostToBoard],
        ['postComment', addCommentToBoard],
        ['postPostit', addPostItToBoard],
        ['postAnswer', addAnswerToReflectionQuestion]
    ];

    it.each(cases)('%s overwrites a spoofed authorId with the caller', async (action, service) => {
        const ctx = makeCtx({ tabId: 'tab-1', bbId: 1, authorId: SPOOFED_ID, post: { text: 'x' } });

        await controller[action](ctx);

        expect(service).toHaveBeenCalledWith(expect.objectContaining({ authorId: CALLER_ID }));
        expect(service).not.toHaveBeenCalledWith(expect.objectContaining({ authorId: SPOOFED_ID }));
        // Everything else in the body passes through untouched.
        expect(service).toHaveBeenCalledWith(expect.objectContaining({ tabId: 'tab-1', bbId: 1 }));
    });

    it.each(cases)('%s sets the author when the body names none', async (action, service) => {
        const ctx = makeCtx({ tabId: 'tab-1', bbId: 1 });

        await controller[action](ctx);

        expect(service).toHaveBeenCalledWith(expect.objectContaining({ authorId: CALLER_ID }));
    });
});
