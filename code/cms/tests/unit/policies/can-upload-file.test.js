const { policy } = require('@strapi/utils');

const canUploadFile = require('../../../src/policies/can-upload-file');

/*
`POST /api/upload` takes `ref`, `refId` and `field` and writes the file into that entity's media
field, so an authenticated user could drop an image into any school's gallery. Uploading without a
target stays open — that is how post and post-it media are uploaded before the building block
endpoints link them.
*/

const USER_ID = 42;
/* The upload plugin puts every content API upload into its own folder and remembers its id in
 * the plugin store, so a file sitting there has not been assigned to anybody yet.
 */
const API_UPLOAD_FOLDER_ID = 376;

const SCHOOL_ID = 7;

/* Shaped like a Koa context: `query` is a getter on the prototype delegating to the request, and
 * the policy receives it through Strapi's own `createPolicyContext`, which copies only own
 * properties. A mock with `query` as an own property hid that `ctx.query` is undefined in a policy.
 */
const makeCtx = ({ body = {}, query = {}, files, noUser = false, rights = 'admin' } = {}) => {
    const koaCtx = Object.create({
        get query() {
            return this.request.query;
        }
    });
    Object.assign(koaCtx, {
        state: { user: noUser ? undefined : { id: USER_ID, schoolEditRights: rights } },
        request: { body, query, files: files && { files } }
    });
    return policy.createPolicyContext('koa', koaCtx);
};

const file = (mimetype, originalFilename) => ({ mimetype, originalFilename });

const mockStrapi = () => {
    const warn = jest.fn();
    global.strapi = {
        db: {
            query: () => ({
                findOne: jest.fn(() =>
                    Promise.resolve({ id: USER_ID, school: { id: SCHOOL_ID, documentId: 'doc' } })
                )
            })
        },
        documents: () => ({ findMany: jest.fn(() => Promise.resolve([])) }),
        store: () => ({ get: jest.fn(() => Promise.resolve({ id: API_UPLOAD_FOLDER_ID })) }),
        log: { warn, error: jest.fn() }
    };
    return { warn };
};

const run = (ctx) => canUploadFile(ctx, {}, { strapi: global.strapi });

describe('can-upload-file policy', () => {
    afterEach(() => {
        delete global.strapi;
        jest.restoreAllMocks();
    });

    // The regular flow: upload first, link through the building block endpoints afterwards.
    it('allows an upload without a target', async () => {
        mockStrapi();

        await expect(run(makeCtx())).resolves.toBe(true);
    });

    it('allows attaching to the own profile', async () => {
        mockStrapi();
        const ctx = makeCtx({
            body: {
                ref: 'plugin::users-permissions.user',
                refId: String(USER_ID),
                field: 'profilePicture'
            }
        });

        await expect(run(ctx)).resolves.toBe(true);
    });

    it('denies attaching to a foreign profile', async () => {
        const { warn } = mockStrapi();
        const ctx = makeCtx({
            body: { ref: 'plugin::users-permissions.user', refId: '43', field: 'profilePicture' }
        });

        await expect(run(ctx)).resolves.toBe(false);
        expect(warn).toHaveBeenCalled();
    });

    it('allows an editor to attach to their own school', async () => {
        mockStrapi();
        const ctx = makeCtx({
            rights: 'editor',
            body: { ref: 'api::school.school', refId: String(SCHOOL_ID), field: 'galleryImages' }
        });

        await expect(run(ctx)).resolves.toBe(true);
    });

    it('denies attaching to a foreign school', async () => {
        mockStrapi();
        const ctx = makeCtx({
            body: { ref: 'api::school.school', refId: '999', field: 'galleryImages' }
        });

        await expect(run(ctx)).resolves.toBe(false);
    });

    it('denies a plain member attaching to their own school', async () => {
        mockStrapi();
        const ctx = makeCtx({
            rights: 'member',
            body: { ref: 'api::school.school', refId: String(SCHOOL_ID), field: 'galleryImages' }
        });

        await expect(run(ctx)).resolves.toBe(false);
    });

    it('denies any other content type', async () => {
        mockStrapi();
        const ctx = makeCtx({
            body: { ref: 'api::protopractic.protopractic', refId: '1', field: 'image' }
        });

        await expect(run(ctx)).resolves.toBe(false);
    });

    // `POST /upload?id=<fileId>` is dispatched by the plugin to replaceFile / updateFileInfo for
    // that id. The `ref` check never sees the target, so the policy has to refuse the path itself.
    it('denies replacing a file through ?id=, even without a ref', async () => {
        const { warn } = mockStrapi();

        await expect(run(makeCtx({ query: { id: '123' } }))).resolves.toBe(false);
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('replace file 123'));
    });

    it('denies without a logged-in user', async () => {
        mockStrapi();

        await expect(run(makeCtx({ noUser: true }))).resolves.toBe(false);
    });

    // The policy sees the declared type and the file name only; content detection runs later in
    // the plugin controller, driven by `security.deniedTypes` in config/plugins.js.
    describe('file types', () => {
        it('allows an image without a target', async () => {
            mockStrapi();
            const ctx = makeCtx({ files: file('image/png', 'a.png') });

            await expect(run(ctx)).resolves.toBe(true);
        });

        it.each([
            ['image/svg+xml', 'a.svg'],
            ['text/html', 'a.html'],
            ['application/zip', 'a.zip'],
            ['application/javascript', 'a.js']
        ])('denies %s', async (mime, name) => {
            const { warn } = mockStrapi();

            await expect(run(makeCtx({ files: file(mime, name) }))).resolves.toBe(false);
            expect(warn).toHaveBeenCalledWith(expect.stringContaining(name));
        });

        it('denies a request when one of several files is bad', async () => {
            mockStrapi();
            const ctx = makeCtx({
                files: [file('image/png', 'a.png'), file('image/svg+xml', 'b.svg')]
            });

            await expect(run(ctx)).resolves.toBe(false);
        });

        it('allows several allowed files', async () => {
            mockStrapi();
            const ctx = makeCtx({
                files: [file('image/png', 'a.png'), file('application/pdf', 'b.pdf')]
            });

            await expect(run(ctx)).resolves.toBe(true);
        });

        it('denies an svg disguised as image/png by its extension', async () => {
            mockStrapi();

            await expect(run(makeCtx({ files: file('image/png', 'x.svg') }))).resolves.toBe(false);
        });

        it('still runs the ref check for allowed files', async () => {
            mockStrapi();
            const ctx = makeCtx({
                files: file('image/png', 'a.png'),
                body: {
                    ref: 'plugin::users-permissions.user',
                    refId: '43',
                    field: 'profilePicture'
                }
            });

            await expect(run(ctx)).resolves.toBe(false);
        });
    });
});
