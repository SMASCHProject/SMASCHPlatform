const {
    ownsFolder,
    ownsFile,
    mayAttachTo,
    hasSchoolEditRights
} = require('../../../../src/features/policies/upload-ownership');

/*
Files have no owner in the database: `createdBy` is empty for all of them and `related` mostly
points at a component. The folder layout the frontend maintains is the attribution, so these
checks read it (CLEANUP.md point 12).
*/

const USER_ID = 42;
/* The upload plugin puts every content API upload into its own folder and remembers its id in
 * the plugin store, so a file sitting there has not been assigned to anybody yet.
 */
const API_UPLOAD_FOLDER_ID = 376;

const SCHOOL_ID = 7;
const SCHOOL_DOCUMENT_ID = 'school-doc';

/* The protopractice folder is named after the documentId, not after `base.title`: a title is
 * neither unique nor owned, so anybody could create a protopractice with a foreign title and take
 * over its folder. `PP_TITLE` only appears here as a *folder name that must no longer work*.
 */
const PP_DOCUMENT_ID = 'pp-doc-mine';
const FOREIGN_PP_DOCUMENT_ID = 'pp-doc-foreign';
const PP_TITLE = 'Soundcheck';

const user = (overrides = {}) => ({ id: USER_ID, schoolEditRights: 'admin', ...overrides });

const participatingPP = () => ({
    documentId: PP_DOCUMENT_ID,
    base: { owners: [{ id: USER_ID }], members: [] }
});

const foreignPP = () => ({
    documentId: FOREIGN_PP_DOCUMENT_ID,
    base: { owners: [{ id: 999 }], members: [{ id: 998 }] }
});

/* Every protopractice the fake instance knows, keyed by documentId. Anything else — a leftover
 * title folder, a template, an invented id — resolves to null, which is a refusal.
 */
const ALL_PROTOPRACTICES = [participatingPP(), foreignPP()];

/**
 * @param {Object} params
 * @param {Object|null} params.school - what the user lookup answers with
 * @param {Array} params.protopractices - the protopractices the lookup can find, by documentId
 */
const mockStrapi = ({
    school = { id: SCHOOL_ID, documentId: SCHOOL_DOCUMENT_ID },
    protopractices = ALL_PROTOPRACTICES
} = {}) => {
    const findOne = jest.fn(({ documentId }) =>
        Promise.resolve(protopractices.find((pp) => pp.documentId === documentId) ?? null)
    );
    global.strapi = {
        db: { query: () => ({ findOne: jest.fn(() => Promise.resolve({ id: USER_ID, school })) }) },
        documents: jest.fn(() => ({ findOne })),
        store: () => ({ get: jest.fn(() => Promise.resolve({ id: API_UPLOAD_FOLDER_ID })) }),
        log: { warn: jest.fn(), error: jest.fn() }
    };
    return { findOne };
};

describe('upload-ownership', () => {
    afterEach(() => {
        delete global.strapi;
        jest.restoreAllMocks();
    });

    describe('hasSchoolEditRights', () => {
        // Mirrors `hasEditRights` in the frontend, which includes editors.
        it.each([
            ['admin', true],
            ['editor', true],
            ['member', false],
            [undefined, false]
        ])('%s -> %s', (rights, expected) => {
            expect(hasSchoolEditRights({ id: 1, schoolEditRights: rights })).toBe(expected);
        });
    });

    describe('ownsFolder', () => {
        it('accepts the own profile picture folder', async () => {
            mockStrapi();

            await expect(
                ownsFolder({
                    user: user(),
                    parentFolderName: 'profilePictures',
                    folderName: String(USER_ID)
                })
            ).resolves.toBe(true);
        });

        it('refuses a foreign profile picture folder', async () => {
            mockStrapi();

            await expect(
                ownsFolder({ user: user(), parentFolderName: 'profilePictures', folderName: '43' })
            ).resolves.toBe(false);
        });

        // The frontend names this folder after the documentId; the numeric id is accepted too.
        it.each([SCHOOL_DOCUMENT_ID, String(SCHOOL_ID)])(
            'accepts the own school folder (%s)',
            async (folderName) => {
                mockStrapi();

                await expect(
                    ownsFolder({ user: user(), parentFolderName: 'schoolPictures', folderName })
                ).resolves.toBe(true);
            }
        );

        it('refuses a school folder without edit rights', async () => {
            mockStrapi();

            await expect(
                ownsFolder({
                    user: user({ schoolEditRights: 'member' }),
                    parentFolderName: 'schoolPictures',
                    folderName: SCHOOL_DOCUMENT_ID
                })
            ).resolves.toBe(false);
        });

        it('refuses a foreign school folder', async () => {
            mockStrapi();

            await expect(
                ownsFolder({
                    user: user(),
                    parentFolderName: 'schoolPictures',
                    folderName: 'other-school'
                })
            ).resolves.toBe(false);
        });

        it('accepts a protopractice folder the user takes part in', async () => {
            const { findOne } = mockStrapi();

            await expect(
                ownsFolder({
                    user: user(),
                    parentFolderName: 'protopracticesImages',
                    folderName: PP_DOCUMENT_ID
                })
            ).resolves.toBe(true);
            // The lookup goes by documentId, never by a filter on the title.
            expect(findOne).toHaveBeenCalledWith(
                expect.objectContaining({ documentId: PP_DOCUMENT_ID })
            );
        });

        it('refuses the folder of a protopractice the user does not take part in', async () => {
            mockStrapi();

            await expect(
                ownsFolder({
                    user: user(),
                    parentFolderName: 'protopracticesImages',
                    folderName: FOREIGN_PP_DOCUMENT_ID
                })
            ).resolves.toBe(false);
        });

        /* The attack the switch closes: a folder named after a title was owned by everybody who
         * could create a protopractice of that name. A title is not a documentId, so it now
         * resolves to nothing.
         */
        it('refuses a folder still named after a protopractice title', async () => {
            mockStrapi();

            await expect(
                ownsFolder({
                    user: user(),
                    parentFolderName: 'protopracticesImages',
                    folderName: PP_TITLE
                })
            ).resolves.toBe(false);
        });

        // A template resolves to no protopractice, so its folder belongs to nobody — matching
        // `ProtopracticePOV.Preview`, which is read-only.
        it('refuses an unknown documentId', async () => {
            mockStrapi();

            await expect(
                ownsFolder({
                    user: user(),
                    parentFolderName: 'protopracticesImages',
                    folderName: 'does-not-exist'
                })
            ).resolves.toBe(false);
        });

        // Hand-made folders from the admin panel are not part of the scheme.
        it('refuses an unknown parent folder', async () => {
            mockStrapi();

            await expect(
                ownsFolder({ user: user(), parentFolderName: 'Example Test', folderName: 'German' })
            ).resolves.toBe(false);
        });

        it('refuses without a user', async () => {
            mockStrapi();

            await expect(
                ownsFolder({
                    user: null,
                    parentFolderName: 'profilePictures',
                    folderName: String(USER_ID)
                })
            ).resolves.toBe(false);
        });
    });

    describe('ownsFile', () => {
        // Older files sit in the root; refusing those would leave them undeletable.
        it('accepts a file that has no folder at all', async () => {
            mockStrapi();

            await expect(ownsFile({ user: user(), file: { id: 1, folder: null } })).resolves.toBe(
                true
            );
        });

        /* Measured against the running instance: `POST /api/upload` does *not* leave files in the
         * root — the plugin drops them into its own folder ("API Uploads", suffixed when the name
         * is taken). Treating that as "belongs to nobody" broke the whole upload flow, since
         * moving happens in a second request.
         */
        it('accepts a file still sitting in the api upload folder', async () => {
            mockStrapi();
            const file = {
                id: 1,
                folder: { id: API_UPLOAD_FOLDER_ID, name: 'API Uploads (1)', parent: null }
            };

            await expect(ownsFile({ user: user(), file })).resolves.toBe(true);
        });

        it('refuses a file in a different root folder', async () => {
            mockStrapi();
            const file = { id: 1, folder: { id: 999, name: 'API Uploads', parent: null } };

            await expect(ownsFile({ user: user(), file })).resolves.toBe(false);
        });

        it('accepts a file in the own profile picture folder', async () => {
            mockStrapi();
            const file = {
                id: 1,
                folder: { name: String(USER_ID), parent: { name: 'profilePictures' } }
            };

            await expect(ownsFile({ user: user(), file })).resolves.toBe(true);
        });

        it('refuses a file in a foreign profile picture folder', async () => {
            mockStrapi();
            const file = { id: 1, folder: { name: '43', parent: { name: 'profilePictures' } } };

            await expect(ownsFile({ user: user(), file })).resolves.toBe(false);
        });

        it('accepts a file in the folder of a protopractice the user takes part in', async () => {
            mockStrapi();
            const file = {
                id: 1,
                folder: { name: PP_DOCUMENT_ID, parent: { name: 'protopracticesImages' } }
            };

            await expect(ownsFile({ user: user(), file })).resolves.toBe(true);
        });

        it('refuses a file in a foreign protopractice folder', async () => {
            mockStrapi();
            const file = {
                id: 1,
                folder: { name: FOREIGN_PP_DOCUMENT_ID, parent: { name: 'protopracticesImages' } }
            };

            await expect(ownsFile({ user: user(), file })).resolves.toBe(false);
        });

        // Not yet migrated by `src/migrations/renameProtopracticeFolders.js`: nobody owns it until then.
        it('refuses a file in a folder still named after a protopractice title', async () => {
            mockStrapi();
            const file = {
                id: 1,
                folder: { name: PP_TITLE, parent: { name: 'protopracticesImages' } }
            };

            await expect(ownsFile({ user: user(), file })).resolves.toBe(false);
        });

        it('refuses a missing file', async () => {
            mockStrapi();

            await expect(ownsFile({ user: user(), file: null })).resolves.toBe(false);
        });
    });

    describe('mayAttachTo', () => {
        it('accepts the own user record', async () => {
            mockStrapi();

            await expect(
                mayAttachTo({
                    user: user(),
                    ref: 'plugin::users-permissions.user',
                    refId: USER_ID
                })
            ).resolves.toBe(true);
        });

        it('refuses a foreign user record', async () => {
            mockStrapi();

            await expect(
                mayAttachTo({ user: user(), ref: 'plugin::users-permissions.user', refId: 43 })
            ).resolves.toBe(false);
        });

        // `prepareGalleryImages` sends the numeric school id here, unlike the folder name.
        it('accepts the own school', async () => {
            mockStrapi();

            await expect(
                mayAttachTo({ user: user(), ref: 'api::school.school', refId: SCHOOL_ID })
            ).resolves.toBe(true);
        });

        it('refuses a foreign school', async () => {
            mockStrapi();

            await expect(
                mayAttachTo({ user: user(), ref: 'api::school.school', refId: 999 })
            ).resolves.toBe(false);
        });

        it('refuses the own school without edit rights', async () => {
            mockStrapi();

            await expect(
                mayAttachTo({
                    user: user({ schoolEditRights: 'member' }),
                    ref: 'api::school.school',
                    refId: SCHOOL_ID
                })
            ).resolves.toBe(false);
        });

        // Post and post-it media are uploaded without a ref and linked by the block endpoints.
        it('refuses any other content type', async () => {
            mockStrapi();

            await expect(
                mayAttachTo({ user: user(), ref: 'api::protopractic.protopractic', refId: 1 })
            ).resolves.toBe(false);
        });
    });
});
