const isPPOwner = require('../../../../src/api/protopractic/policies/is-pp-owner');

const OWNER_ID = 1;
const MEMBER_ID = 2;

// Explicit marker: passing `documentId: undefined` would fall back to the default parameter
// and silently test the wrong thing.
const NO_ID = Symbol('no document id');

const makeCtx = ({ userId = OWNER_ID, accountType = 'teacher', documentId = 'pp-1' } = {}) => ({
    state: { user: { id: userId, accountType } },
    params: documentId === NO_ID ? {} : { id: documentId }
});

const mockStrapi = (protopractice) => {
    const findOne = jest.fn().mockResolvedValue(protopractice);
    const strapi = {
        documents: jest.fn().mockReturnValue({ findOne }),
        log: { warn: jest.fn() }
    };
    global.strapi = strapi;
    return { strapi, findOne };
};

const pp = (ownerIds) => ({
    documentId: 'pp-1',
    base: { owners: ownerIds.map((id) => ({ id })) }
});

describe('is-pp-owner policy', () => {
    afterEach(() => {
        delete global.strapi;
    });

    it('allows an owner of the protopractice', async () => {
        const { strapi } = mockStrapi(pp([OWNER_ID, 99]));

        await expect(isPPOwner(makeCtx(), {}, { strapi })).resolves.toBe(true);
    });

    // Members may work inside a protopractice but must not change or delete it.
    it('denies a member who is not an owner', async () => {
        const { strapi } = mockStrapi(pp([OWNER_ID]));

        await expect(isPPOwner(makeCtx({ userId: MEMBER_ID }), {}, { strapi })).resolves.toBe(
            false
        );
    });

    // Deliberate: the frontend hides the edit menu from platform admins too.
    it('gives platform admins no bypass', async () => {
        const { strapi } = mockStrapi(pp([OWNER_ID]));
        const ctx = makeCtx({ userId: 42, accountType: 'admin' });

        await expect(isPPOwner(ctx, {}, { strapi })).resolves.toBe(false);
    });

    it('denies when the protopractice does not exist', async () => {
        const { strapi } = mockStrapi(null);

        await expect(isPPOwner(makeCtx(), {}, { strapi })).resolves.toBe(false);
    });

    it('denies without a document id and does not query', async () => {
        const { strapi, findOne } = mockStrapi(pp([OWNER_ID]));

        await expect(isPPOwner(makeCtx({ documentId: NO_ID }), {}, { strapi })).resolves.toBe(
            false
        );
        expect(findOne).not.toHaveBeenCalled();
    });

    it('denies an unauthenticated request', async () => {
        const { strapi } = mockStrapi(pp([OWNER_ID]));
        const ctx = { state: {}, params: { id: 'pp-1' } };

        await expect(isPPOwner(ctx, {}, { strapi })).resolves.toBe(false);
    });

    // A protopractice without owners must not accidentally authorise everyone.
    it('denies when the owners list is empty or missing', async () => {
        const { strapi } = mockStrapi({ documentId: 'pp-1', base: {} });

        await expect(isPPOwner(makeCtx(), {}, { strapi })).resolves.toBe(false);
    });
});
