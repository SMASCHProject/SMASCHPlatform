const { errors } = require('@strapi/utils');

jest.mock('@strapi/strapi', () => ({
    factories: { createCoreController: (uid, config) => config() }
}));
jest.mock('../../../../src/api/protopractic/services/createProtopractice', () => ({
    createProtopractice: jest.fn()
}));
jest.mock('../../../../src/api/protopractic/services/deleteGroupAccounts', () => ({
    deleteGroupAccounts: jest.fn()
}));

const controller = require('../../../../src/api/protopractic/controllers/protopractic');
const {
    createProtopractice
} = require('../../../../src/api/protopractic/services/createProtopractice');

const caller = { id: 1, email: 'caller@example.org' };

const validBody = {
    base: { title: 'My PP', schools: [1], members: { set: [] }, owners: [2] },
    groupAccounts: [],
    template: 'tpl-1'
};

const ctxFor = (body = validBody) => ({
    request: { body },
    state: { user: caller },
    send: jest.fn(),
    badRequest: jest.fn(),
    throw: jest.fn()
});

afterEach(() => {
    jest.clearAllMocks();
});

describe('protopractic controller: create body validation', () => {
    it('creates the protopractice for a valid body', async () => {
        createProtopractice.mockResolvedValue({ documentId: 'pp-1' });
        const ctx = ctxFor();

        await controller.create(ctx);

        expect(createProtopractice).toHaveBeenCalledWith(validBody, caller);
        expect(ctx.send).toHaveBeenCalledWith({ documentId: 'pp-1' });
        expect(ctx.badRequest).not.toHaveBeenCalled();
    });

    it('rejects a missing base without touching the service', async () => {
        const ctx = ctxFor({ ...validBody, base: undefined });

        await controller.create(ctx);

        expect(ctx.badRequest).toHaveBeenCalled();
        expect(createProtopractice).not.toHaveBeenCalled();
    });

    it('rejects a base without a title', async () => {
        const ctx = ctxFor({
            ...validBody,
            base: { schools: [1], members: { set: [] }, owners: [2] }
        });

        await controller.create(ctx);

        expect(ctx.badRequest).toHaveBeenCalled();
        expect(createProtopractice).not.toHaveBeenCalled();
    });

    // The service does `groupAccounts.map(...)`; a non-array would throw a TypeError deep inside.
    it('rejects group accounts that are not an array', async () => {
        const ctx = ctxFor({ ...validBody, groupAccounts: undefined });

        await controller.create(ctx);

        expect(ctx.badRequest).toHaveBeenCalled();
        expect(createProtopractice).not.toHaveBeenCalled();
    });

    it('accepts an empty group-account list', async () => {
        createProtopractice.mockResolvedValue({ documentId: 'pp-2' });
        const ctx = ctxFor({ ...validBody, groupAccounts: [] });

        await controller.create(ctx);

        expect(createProtopractice).toHaveBeenCalled();
        expect(ctx.badRequest).not.toHaveBeenCalled();
    });

    it('rejects a missing template documentId', async () => {
        const ctx = ctxFor({ ...validBody, template: undefined });

        await controller.create(ctx);

        expect(ctx.badRequest).toHaveBeenCalled();
        expect(createProtopractice).not.toHaveBeenCalled();
    });
});

/*
POST /protopractics answers 400 only for the validation errors thrown before anything is written.
A validation error from a later write leaves group accounts behind and is not the caller's to fix.
*/
describe('protopractic controller: create error mapping', () => {
    it('answers a taken username with 400 and the names', async () => {
        createProtopractice.mockRejectedValue(
            new errors.ValidationError('USERNAME_TAKEN', { usernames: ['gruppe1'] })
        );
        const ctx = ctxFor();

        await controller.create(ctx);

        expect(ctx.badRequest).toHaveBeenCalledWith('USERNAME_TAKEN', { usernames: ['gruppe1'] });
        expect(ctx.throw).not.toHaveBeenCalled();
    });

    it('answers a caller without email with 400', async () => {
        createProtopractice.mockRejectedValue(new errors.ValidationError('No caller email'));
        const ctx = ctxFor();

        await controller.create(ctx);

        expect(ctx.badRequest).toHaveBeenCalledWith('No caller email', {});
    });

    it('keeps any other validation error a 500', async () => {
        const error = new errors.ValidationError('This attribute must be unique');
        createProtopractice.mockRejectedValue(error);
        const ctx = ctxFor();

        await controller.create(ctx);

        expect(ctx.badRequest).not.toHaveBeenCalled();
        expect(ctx.throw).toHaveBeenCalledWith(500, error);
    });
});
