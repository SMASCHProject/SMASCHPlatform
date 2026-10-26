const canEditBlockContent = require('../../../../src/api/building-block/policies/can-edit-block-content');

/*
All 15 buildingblock routes were enabled for `authenticated` and carried `policies: []`, so any
logged-in user could write into someone else's protopractice (CLEANUP.md point 12). The rule
mirrors `getUserContainerPermissions` in the frontend: owners *and* members may write — group
accounts are members, so an owner-only check would lock pupils out of the boards.
*/

const OWNER = 10;
const MEMBER = 20;
const PUPIL_GROUP = 30;
const OUTSIDER = 99;

const protopractice = (overrides = {}) => ({
    documentId: 'pp-1',
    isFinished: false,
    base: {
        owners: [{ id: OWNER }],
        members: [{ id: MEMBER }, { id: PUPIL_GROUP }]
    },
    ...overrides
});

/**
 * The policy resolves the tab through `documents(...).findMany` with an $or over tabs and
 * subtabs. `found` is what that lookup answers with.
 */
const mockStrapi = (found) => {
    const matches = Array.isArray(found) ? found : [found].filter(Boolean);
    const findMany = jest.fn(() => Promise.resolve(matches));
    global.strapi = {
        documents: jest.fn(() => ({ findMany })),
        log: { warn: jest.fn(), error: jest.fn() }
    };
    return { findMany };
};

/** 12 endpoints carry the ids in the body, the three DELETE routes in the query. */
const makeCtx = ({ userId = OWNER, tabId = 'tab-1', inQuery = false } = {}) => ({
    state: { user: userId === null ? null : { id: userId } },
    request: inQuery ? { body: {}, query: { tabId } } : { body: { tabId }, query: {} }
});

const run = (ctx) => canEditBlockContent(ctx, {}, { strapi: global.strapi });

afterEach(() => {
    jest.clearAllMocks();
    delete global.strapi;
});

describe('can-edit-block-content policy', () => {
    describe('who may write', () => {
        it('allows an owner', async () => {
            mockStrapi(protopractice());

            await expect(run(makeCtx({ userId: OWNER }))).resolves.toBe(true);
        });

        it('allows a member', async () => {
            mockStrapi(protopractice());

            await expect(run(makeCtx({ userId: MEMBER }))).resolves.toBe(true);
        });

        // The whole point: pupil groups are members and have to be able to post.
        it('allows a group account, because it is a member', async () => {
            mockStrapi(protopractice());

            await expect(run(makeCtx({ userId: PUPIL_GROUP }))).resolves.toBe(true);
        });

        it('reads the tab id from the query as well, for the DELETE routes', async () => {
            const { findMany } = mockStrapi(protopractice());

            await expect(run(makeCtx({ userId: MEMBER, inQuery: true }))).resolves.toBe(true);
            expect(findMany).toHaveBeenCalledTimes(1);
        });
    });

    describe('who may not', () => {
        // This is the hole that was open.
        it('denies someone who does not take part', async () => {
            mockStrapi(protopractice());

            await expect(run(makeCtx({ userId: OUTSIDER }))).resolves.toBe(false);
            expect(global.strapi.log.warn).toHaveBeenCalledWith(
                expect.stringContaining('does not take part')
            );
        });

        // The frontend gives platform admins GuestSuperAdmin, which is read-only. Being an admin
        // is not represented here at all — only taking part counts.
        it('denies a user who is neither owner nor member, whatever else they are', async () => {
            mockStrapi(protopractice({ base: { owners: [], members: [] } }));

            await expect(run(makeCtx({ userId: OWNER }))).resolves.toBe(false);
        });

        it('denies writing into a finished protopractice', async () => {
            mockStrapi(protopractice({ isFinished: true }));

            await expect(run(makeCtx({ userId: OWNER }))).resolves.toBe(false);
            expect(global.strapi.log.warn).toHaveBeenCalledWith(
                expect.stringContaining('is finished')
            );
        });

        /* `protopractic.tabs` is unidirectional, so the same tab can hang under two
         * protopractices. Taking the first match (the old `limit: 1`, without a sort) would
         * authorise against whichever row the database happened to return first. */
        it('denies a tab that resolves to more than one protopractice', async () => {
            mockStrapi([protopractice(), protopractice({ documentId: 'pp-2' })]);

            await expect(run(makeCtx({ userId: OWNER }))).resolves.toBe(false);
            expect(global.strapi.log.error).toHaveBeenCalledWith(
                expect.stringContaining('belongs to 2 protopractices')
            );
        });

        // A tab of a pp-template resolves to no protopractice; template content is preview-only.
        it('denies a tab that belongs to no protopractice', async () => {
            mockStrapi(null);

            await expect(run(makeCtx())).resolves.toBe(false);
            expect(global.strapi.log.warn).toHaveBeenCalledWith(
                expect.stringContaining('belongs to no protopractice')
            );
        });
    });

    describe('fail closed', () => {
        it('denies without a user', async () => {
            const { findMany } = mockStrapi(protopractice());

            await expect(run(makeCtx({ userId: null }))).resolves.toBe(false);
            // No lookup at all — nothing to authorise against.
            expect(findMany).not.toHaveBeenCalled();
        });

        it('denies without a tab id', async () => {
            const { findMany } = mockStrapi(protopractice());
            const ctx = { state: { user: { id: OWNER } }, request: { body: {}, query: {} } };

            await expect(run(ctx)).resolves.toBe(false);
            expect(findMany).not.toHaveBeenCalled();
        });

        it('denies when the protopractice has no base', async () => {
            mockStrapi({ documentId: 'pp-1', isFinished: false });

            await expect(run(makeCtx())).resolves.toBe(false);
        });
    });
});
