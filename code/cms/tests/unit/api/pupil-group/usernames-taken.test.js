const controller = require('../../../../src/api/pupil-group/controllers/pupil-group');
const canCheckUsernames = require('../../../../src/api/pupil-group/policies/can-check-usernames');
const {
    findTakenUsernames
} = require('../../../../src/api/pupil-group/services/findTakenUsernames');

const mockStrapi = (existingUsernames = []) => {
    const findMany = jest
        .fn()
        .mockResolvedValue(existingUsernames.map((username) => ({ username })));
    global.strapi = {
        db: { query: jest.fn().mockReturnValue({ findMany }) },
        log: { warn: jest.fn() }
    };
    return { findMany };
};

afterEach(() => {
    delete global.strapi;
});

describe('findTakenUsernames', () => {
    it('reports names used by any user, in the requested spelling', async () => {
        const { findMany } = mockStrapi(['klasse 2']);

        await expect(findTakenUsernames(['Klasse 2', 'Klasse 3'])).resolves.toEqual(['Klasse 2']);
        expect(findMany.mock.calls[0][0]).toEqual({
            select: ['username'],
            where: { username: { $in: ['Klasse 2', 'Klasse 3'] } }
        });
    });

    // MySQL compares through an accent-insensitive collation; the insert would fail.
    it('treats accent variants as the same name', async () => {
        mockStrapi(['Müller']);

        await expect(findTakenUsernames(['Muller'])).resolves.toEqual(['Muller']);
    });

    it('reports names requested twice in the same batch', async () => {
        mockStrapi();

        await expect(findTakenUsernames(['A', 'b', 'a'])).resolves.toEqual(['A', 'a']);
    });

    it('does not query for an empty list', async () => {
        const { findMany } = mockStrapi();

        await expect(findTakenUsernames([])).resolves.toEqual([]);
        expect(findMany).not.toHaveBeenCalled();
    });
});

describe('pupil-group usernamesTaken', () => {
    const ctxFor = (body) => ({ request: { body }, send: jest.fn(), badRequest: jest.fn() });

    it('answers the taken names', async () => {
        mockStrapi(['Klasse 2']);
        const ctx = ctxFor({ usernames: ['Klasse 2', 'Klasse 3'] });

        await controller.usernamesTaken(ctx);

        expect(ctx.send).toHaveBeenCalledWith({ taken: ['Klasse 2'] });
    });

    it.each([
        ['no list', {}],
        ['not strings', { usernames: [1] }],
        ['too many names', { usernames: Array.from({ length: 51 }, (_, i) => `n${i}`) }]
    ])('rejects %s', async (_, body) => {
        const { findMany } = mockStrapi();
        const ctx = ctxFor(body);

        await controller.usernamesTaken(ctx);

        expect(ctx.badRequest).toHaveBeenCalled();
        expect(findMany).not.toHaveBeenCalled();
    });
});

describe('can-check-usernames policy', () => {
    const run = (user) => {
        mockStrapi();
        return canCheckUsernames({ state: { user } }, {}, { strapi: global.strapi });
    };

    it('lets teachers and platform admins through', () => {
        expect(run({ id: 1, accountType: 'teacher' })).toBe(true);
        expect(run({ id: 9, accountType: 'admin' })).toBe(true);
    });

    it('refuses pupil groups', () => {
        expect(run({ id: 5, accountType: 'pupils_group' })).toBe(false);
    });

    it('refuses a request without a user (API token)', () => {
        expect(run(undefined)).toBe(false);
    });
});
