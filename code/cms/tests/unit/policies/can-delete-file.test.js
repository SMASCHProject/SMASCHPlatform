const canDeleteFile = require('../../../src/policies/can-delete-file');

/*
`plugin::upload.content-api.destroy` is enabled for the authenticated role and the plugin route
carries no policy, so every logged-in user could delete every file in the media library
(CLEANUP.md point 12). Attribution comes from the folder — see upload-ownership.js.
*/

const USER_ID = 42;
/* The upload plugin puts every content API upload into its own folder and remembers its id in
 * the plugin store, so a file sitting there has not been assigned to anybody yet.
 */
const API_UPLOAD_FOLDER_ID = 376;

const SCHOOL_DOCUMENT_ID = 'school-doc';

/* Protopractice folders are named after the documentId. A title is neither unique nor owned, so
 * naming the folder after `base.title` let anybody take over a foreign folder by creating a
 * protopractice of the same name.
 */
const PP_DOCUMENT_ID = 'pp-doc-mine';
const FOREIGN_PP_DOCUMENT_ID = 'pp-doc-foreign';

const makeCtx = ({ fileId = '1', noUser = false, rights = 'admin' } = {}) => ({
    state: { user: noUser ? undefined : { id: USER_ID, schoolEditRights: rights } },
    params: fileId === null ? {} : { id: fileId }
});

const mockStrapi = ({ file = { id: 1, folder: null }, protopractices = [] } = {}) => {
    const warn = jest.fn();
    global.strapi = {
        db: {
            query: (uid) =>
                uid === 'plugin::upload.file'
                    ? { findOne: jest.fn(() => Promise.resolve(file)) }
                    : {
                          findOne: jest.fn(() =>
                              Promise.resolve({
                                  id: USER_ID,
                                  school: { id: 7, documentId: SCHOOL_DOCUMENT_ID }
                              })
                          )
                      }
        },
        documents: () => ({
            findOne: jest.fn(({ documentId }) =>
                Promise.resolve(protopractices.find((pp) => pp.documentId === documentId) ?? null)
            )
        }),
        store: () => ({ get: jest.fn(() => Promise.resolve({ id: API_UPLOAD_FOLDER_ID })) }),
        log: { warn, error: jest.fn() }
    };
    return { warn };
};

const run = (ctx) => canDeleteFile(ctx, {}, { strapi: global.strapi });

describe('can-delete-file policy', () => {
    afterEach(() => {
        delete global.strapi;
        jest.restoreAllMocks();
    });

    it('allows deleting the own profile picture', async () => {
        mockStrapi({
            file: { id: 1, folder: { name: String(USER_ID), parent: { name: 'profilePictures' } } }
        });

        await expect(run(makeCtx())).resolves.toBe(true);
    });

    it('denies deleting a foreign profile picture', async () => {
        const { warn } = mockStrapi({
            file: { id: 1, folder: { name: '43', parent: { name: 'profilePictures' } } }
        });

        await expect(run(makeCtx())).resolves.toBe(false);
        expect(warn).toHaveBeenCalled();
    });

    it('allows an editor to delete media of their own school', async () => {
        mockStrapi({
            file: {
                id: 1,
                folder: { name: SCHOOL_DOCUMENT_ID, parent: { name: 'schoolPictures' } }
            }
        });

        await expect(run(makeCtx({ rights: 'editor' }))).resolves.toBe(true);
    });

    it('denies deleting media of a foreign school', async () => {
        mockStrapi({
            file: { id: 1, folder: { name: 'other-school', parent: { name: 'schoolPictures' } } }
        });

        await expect(run(makeCtx())).resolves.toBe(false);
    });

    it('allows deleting an attachment of a protopractice the user takes part in', async () => {
        mockStrapi({
            file: {
                id: 1,
                folder: { name: PP_DOCUMENT_ID, parent: { name: 'protopracticesImages' } }
            },
            protopractices: [
                { documentId: PP_DOCUMENT_ID, base: { owners: [], members: [{ id: USER_ID }] } }
            ]
        });

        await expect(run(makeCtx())).resolves.toBe(true);
    });

    it('denies deleting an attachment of a foreign protopractice', async () => {
        mockStrapi({
            file: {
                id: 1,
                folder: { name: FOREIGN_PP_DOCUMENT_ID, parent: { name: 'protopracticesImages' } }
            },
            protopractices: [
                { documentId: FOREIGN_PP_DOCUMENT_ID, base: { owners: [{ id: 999 }], members: [] } }
            ]
        });

        await expect(run(makeCtx())).resolves.toBe(false);
    });

    /* The folder of a *different* protopractice, named after its title: even as a participant of
     * my own protopractice I must not reach it. Before the switch, creating a protopractice with
     * that same title was enough.
     */
    it('denies deleting a file from a folder named after a foreign protopractice title', async () => {
        const { warn } = mockStrapi({
            file: {
                id: 1,
                folder: { name: 'Fremde PP', parent: { name: 'protopracticesImages' } }
            },
            protopractices: [
                { documentId: PP_DOCUMENT_ID, base: { owners: [{ id: USER_ID }], members: [] } }
            ]
        });

        await expect(run(makeCtx())).resolves.toBe(false);
        expect(warn).toHaveBeenCalled();
    });

    it('denies deleting a file from a folder with an unknown documentId', async () => {
        mockStrapi({
            file: {
                id: 1,
                folder: { name: 'does-not-exist', parent: { name: 'protopracticesImages' } }
            }
        });

        await expect(run(makeCtx())).resolves.toBe(false);
    });

    // Files created through the admin panel are outside the scheme and stay with it.
    it('denies deleting a file from a hand-made folder', async () => {
        mockStrapi({
            file: { id: 1, folder: { name: 'German', parent: { name: 'AI' } } }
        });

        await expect(run(makeCtx())).resolves.toBe(false);
    });

    // Uploading and moving are two requests; in between the file has no folder.
    it('allows deleting a file that has no folder yet', async () => {
        mockStrapi({ file: { id: 1, folder: null } });

        await expect(run(makeCtx())).resolves.toBe(true);
    });

    // An unknown id belongs to the handler's 404, not to a 403.
    it('lets an unknown file through to the handler', async () => {
        mockStrapi({ file: null });

        await expect(run(makeCtx({ fileId: '999' }))).resolves.toBe(true);
    });

    it('denies without a logged-in user', async () => {
        mockStrapi();

        await expect(run(makeCtx({ noUser: true }))).resolves.toBe(false);
    });

    it('denies without a file id', async () => {
        mockStrapi();

        await expect(run(makeCtx({ fileId: null }))).resolves.toBe(false);
    });
});
