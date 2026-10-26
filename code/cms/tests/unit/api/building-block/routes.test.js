const { routes } = require('../../../../src/api/building-block/routes/building-block');

/*
Which building-block route carries which policy. The moderation routes mirror the controls the
frontend offers to the Admin and Member POVs only; a group account that reached them could approve
its own posts or unlock containers through their settings.
*/

const EDIT = 'api::building-block.can-edit-block-content';
const MODERATE = 'api::building-block.can-moderate-block-content';

const EXPECTED = {
    postAnswer: EDIT,
    postPostit: EDIT,
    deletePostit: EDIT,
    postPost: EDIT,
    deletePost: EDIT,
    postComment: EDIT,
    approvePostit: MODERATE,
    approvePost: MODERATE,
    addMeeting: MODERATE,
    updateMeeting: MODERATE,
    deleteMeeting: MODERATE,
    upload360Video: MODERATE,
    updatePostItSettings: MODERATE,
    updateReflectionQuestionSettings: MODERATE,
    updatePostBoardSettings: MODERATE
};

const policiesByAction = Object.fromEntries(
    routes.map(({ handler, config }) => [handler.replace('building-block.', ''), config.policies])
);

describe('building-block routes', () => {
    it('lists exactly the expected actions', () => {
        expect(Object.keys(policiesByAction).sort()).toEqual(Object.keys(EXPECTED).sort());
    });

    it.each(Object.entries(EXPECTED))('%s carries %s and nothing else', (action, policy) => {
        expect(policiesByAction[action]).toEqual([policy]);
    });
});
