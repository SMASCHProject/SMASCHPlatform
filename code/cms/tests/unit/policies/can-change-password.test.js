const canChangePassword = require('../../../src/policies/can-change-password');

/*
A group account shares one password among a whole pupil group. Only an owner of its protopractice
sets it (`PUT /group-account/:id`); a pupil changing it would lock the others out.
*/

const strapi = { log: { warn: jest.fn() } };

const makeCtx = (user) => ({ state: { user } });

describe('can-change-password', () => {
    it('lets a teacher change their own password', () => {
        expect(canChangePassword(makeCtx({ id: 1, accountType: 'teacher' }), {}, { strapi })).toBe(
            true
        );
    });

    it('refuses a group account', () => {
        expect(
            canChangePassword(makeCtx({ id: 5, accountType: 'pupils_group' }), {}, { strapi })
        ).toBe(false);
        expect(strapi.log.warn).toHaveBeenCalled();
    });

    it('refuses a request without a user', () => {
        expect(canChangePassword(makeCtx(undefined), {}, { strapi })).toBe(false);
    });
});
