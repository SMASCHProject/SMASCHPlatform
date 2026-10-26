const canMoveFiles = require('../../../../src/api/filemover/policies/can-move-files');

/*
`POST /moveFilesToFolder` shipped with `policies: []` while the permission is enabled for the
authenticated role, so any logged-in user could move any file anywhere (CLEANUP.md point 12).
*/

const USER_ID = 42;
/* The upload plugin puts every content API upload into its own folder and remembers its id in
 * the plugin store, so a file sitting there has not been assigned to anybody yet.
 */
const API_UPLOAD_FOLDER_ID = 376;

const SCHOOL_ID = 7;
const SCHOOL_DOCUMENT_ID = 'school-doc';

/* Protopractice folders are named after the documentId — see upload-ownership.js. Naming them
 * after `base.title` let anybody take over a foreign folder by creating a protopractice of the
 * same name.
 */
const PP_DOCUMENT_ID = 'pp-doc-mine';
const FOREIGN_PP_DOCUMENT_ID = 'pp-doc-foreign';

const makeCtx = ({ body, noUser = false, rights = 'admin' } = {}) => ({
    state: { user: noUser ? undefined : { id: USER_ID, schoolEditRights: rights } },
    request: {
        body: body ?? {
            fileIds: [1],
            folderName: String(USER_ID),
            parentFolderName: 'profilePictures'
        }
    }
});

/**
 * @param {Object} params
 * @param {Array} params.files - what the file lookup answers with
 * @param {Array} params.protopractices - the protopractices the lookup can find, by documentId
 */
const mockStrapi = ({ files = [{ id: 1, folder: null }], protopractices = [] } = {}) => {
    const warn = jest.fn();
    global.strapi = {
        db: {
            query: (uid) =>
                uid === 'plugin::upload.file'
                    ? { findMany: jest.fn(() => Promise.resolve(files)) }
                    : {
                          findOne: jest.fn(() =>
                              Promise.resolve({
                                  id: USER_ID,
                                  school: { id: SCHOOL_ID, documentId: SCHOOL_DOCUMENT_ID }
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

const run = (ctx) => canMoveFiles(ctx, {}, { strapi: global.strapi });

describe('can-move-files policy', () => {
    afterEach(() => {
        delete global.strapi;
        jest.restoreAllMocks();
    });

    it('allows moving a fresh upload into the own profile picture folder', async () => {
        mockStrapi();

        await expect(run(makeCtx())).resolves.toBe(true);
    });

    it('denies a foreign target folder', async () => {
        const { warn } = mockStrapi();
        const ctx = makeCtx({
            body: { fileIds: [1], folderName: '43', parentFolderName: 'profilePictures' }
        });

        await expect(run(ctx)).resolves.toBe(false);
        expect(warn).toHaveBeenCalled();
    });

    // Owning the target is not enough: otherwise foreign files could be dragged into it.
    it('denies moving a file that sits in somebody elses folder', async () => {
        const { warn } = mockStrapi({
            files: [{ id: 1, folder: { name: '43', parent: { name: 'profilePictures' } } }]
        });

        await expect(run(makeCtx())).resolves.toBe(false);
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('file 1'));
    });

    it('allows a school folder for an editor of that school', async () => {
        mockStrapi();
        const ctx = makeCtx({
            rights: 'editor',
            body: {
                fileIds: [1],
                folderName: SCHOOL_DOCUMENT_ID,
                parentFolderName: 'schoolPictures'
            }
        });

        await expect(run(ctx)).resolves.toBe(true);
    });

    it('denies a school folder for a plain member', async () => {
        mockStrapi();
        const ctx = makeCtx({
            rights: 'member',
            body: {
                fileIds: [1],
                folderName: SCHOOL_DOCUMENT_ID,
                parentFolderName: 'schoolPictures'
            }
        });

        await expect(run(ctx)).resolves.toBe(false);
    });

    it('allows a protopractice folder the user takes part in', async () => {
        mockStrapi({
            protopractices: [
                { documentId: PP_DOCUMENT_ID, base: { owners: [{ id: USER_ID }], members: [] } }
            ]
        });
        const ctx = makeCtx({
            body: {
                fileIds: [1],
                folderName: PP_DOCUMENT_ID,
                parentFolderName: 'protopracticesImages'
            }
        });

        await expect(run(ctx)).resolves.toBe(true);
    });

    it('denies a protopractice folder of somebody else', async () => {
        mockStrapi({
            protopractices: [
                { documentId: FOREIGN_PP_DOCUMENT_ID, base: { owners: [{ id: 999 }], members: [] } }
            ]
        });
        const ctx = makeCtx({
            body: {
                fileIds: [1],
                folderName: FOREIGN_PP_DOCUMENT_ID,
                parentFolderName: 'protopracticesImages'
            }
        });

        await expect(run(ctx)).resolves.toBe(false);
    });

    /* The folder of a different protopractice, still named after its title. Taking part in my own
     * protopractice must not open it — before the switch, creating one with the same title did.
     */
    it('denies a folder named after a foreign protopractice title', async () => {
        const { warn } = mockStrapi({
            protopractices: [
                { documentId: PP_DOCUMENT_ID, base: { owners: [{ id: USER_ID }], members: [] } }
            ]
        });
        const ctx = makeCtx({
            body: {
                fileIds: [1],
                folderName: 'Fremde PP',
                parentFolderName: 'protopracticesImages'
            }
        });

        await expect(run(ctx)).resolves.toBe(false);
        expect(warn).toHaveBeenCalled();
    });

    it('denies a folder with an unknown documentId', async () => {
        mockStrapi();
        const ctx = makeCtx({
            body: {
                fileIds: [1],
                folderName: 'does-not-exist',
                parentFolderName: 'protopracticesImages'
            }
        });

        await expect(run(ctx)).resolves.toBe(false);
    });

    it('denies without a logged-in user', async () => {
        mockStrapi();

        await expect(run(makeCtx({ noUser: true }))).resolves.toBe(false);
    });

    // The handler answers 422 for these; masking them as a 403 would hide the real problem.
    it.each([
        ['no file ids', { folderName: '42', parentFolderName: 'profilePictures' }],
        ['empty file ids', { fileIds: [], folderName: '42', parentFolderName: 'profilePictures' }],
        ['no folder name', { fileIds: [1], parentFolderName: 'profilePictures' }],
        ['no parent folder', { fileIds: [1], folderName: '42' }]
    ])('leaves a malformed body to the handler: %s', async (_label, body) => {
        mockStrapi();

        await expect(run(makeCtx({ body }))).resolves.toBe(true);
    });
});
