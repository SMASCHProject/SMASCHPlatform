const { planFolderRenames } = require('../../../src/migrations/planFolderRenames');

/*
`src/migrations/renameProtopracticeFolders.js` renames the children of `protopracticesImages`
from the protopractice title to its documentId on every bootstrap — ownership used to hang on a
title, which is neither unique nor owned (CLEANUP.md point 12). Only the decision is tested here;
the migration itself just reads the two lists and writes `upload_folders.name`.
*/

const pp = (documentId, title) => ({ documentId, base: { title } });
const folder = (id, name) => ({ id, name });

describe('planFolderRenames', () => {
    it('renames a folder whose name matches exactly one protopractice title', () => {
        const plan = planFolderRenames({
            folders: [folder(10, 'Soundcheck')],
            protopractices: [pp('pp-doc-a', 'Soundcheck')]
        });

        expect(plan.renames).toEqual([
            { folderId: 10, folderName: 'Soundcheck', documentId: 'pp-doc-a' }
        ]);
        expect(plan.orphans).toEqual([]);
        expect(plan.ambiguous).toEqual([]);
        expect(plan.alreadyMigrated).toEqual([]);
    });

    it('skips a folder that already carries a documentId', () => {
        const plan = planFolderRenames({
            folders: [folder(10, 'pp-doc-a')],
            protopractices: [pp('pp-doc-a', 'Soundcheck')]
        });

        expect(plan.alreadyMigrated).toEqual([{ folderId: 10, folderName: 'pp-doc-a' }]);
        expect(plan.renames).toEqual([]);
    });

    // Handmade folders from the admin panel live here too, and so do folders of deleted
    // protopractices. Both are reported, never touched.
    it('reports a folder without a matching title as an orphan', () => {
        const plan = planFolderRenames({
            folders: [folder(10, 'Example Test')],
            protopractices: [pp('pp-doc-a', 'Soundcheck')]
        });

        expect(plan.orphans).toEqual([{ folderId: 10, folderName: 'Example Test' }]);
        expect(plan.renames).toEqual([]);
    });

    it('reports a title shared by several protopractices as ambiguous', () => {
        const plan = planFolderRenames({
            folders: [folder(10, 'Soundcheck')],
            protopractices: [pp('pp-doc-a', 'Soundcheck'), pp('pp-doc-b', 'Soundcheck')]
        });

        expect(plan.renames).toEqual([]);
        expect(plan.ambiguous).toEqual([
            {
                folderId: 10,
                folderName: 'Soundcheck',
                candidates: ['pp-doc-a', 'pp-doc-b'],
                reason: 'several protopractices share this title'
            }
        ]);
    });

    /* The frontend may already have created the documentId folder while the title folder was
     * still in use. Both hold files of the same protopractice; renaming would give two siblings
     * the same name, so they have to be merged by hand.
     */
    it('reports a collision with an existing sibling as ambiguous', () => {
        const plan = planFolderRenames({
            folders: [folder(10, 'Soundcheck'), folder(11, 'pp-doc-a')],
            protopractices: [pp('pp-doc-a', 'Soundcheck')]
        });

        expect(plan.renames).toEqual([]);
        expect(plan.alreadyMigrated).toEqual([{ folderId: 11, folderName: 'pp-doc-a' }]);
        expect(plan.ambiguous).toEqual([
            {
                folderId: 10,
                folderName: 'Soundcheck',
                candidates: ['pp-doc-a'],
                reason: 'a sibling folder with the target name exists already'
            }
        ]);
    });

    // A read per locale row would otherwise look like two competing protopractices.
    it('treats repeated rows of the same document as one candidate', () => {
        const plan = planFolderRenames({
            folders: [folder(10, 'Soundcheck')],
            protopractices: [pp('pp-doc-a', 'Soundcheck'), pp('pp-doc-a', 'Soundcheck')]
        });

        expect(plan.renames).toEqual([
            { folderId: 10, folderName: 'Soundcheck', documentId: 'pp-doc-a' }
        ]);
        expect(plan.ambiguous).toEqual([]);
    });

    // An orphan costs a manual look; a wrong rename hands somebody else's files to a stranger.
    it.each([['soundcheck'], ['Soundcheck '], [' Soundcheck']])(
        'does not guess at a near miss: %s',
        (folderName) => {
            const plan = planFolderRenames({
                folders: [folder(10, folderName)],
                protopractices: [pp('pp-doc-a', 'Soundcheck')]
            });

            expect(plan.renames).toEqual([]);
            expect(plan.orphans).toEqual([{ folderId: 10, folderName }]);
        }
    );

    it('ignores protopractices without a title or documentId', () => {
        const plan = planFolderRenames({
            folders: [folder(10, 'Soundcheck')],
            protopractices: [
                { documentId: 'pp-doc-b', base: null },
                { documentId: null, base: { title: 'Soundcheck' } },
                pp('pp-doc-a', 'Soundcheck')
            ]
        });

        expect(plan.renames).toEqual([
            { folderId: 10, folderName: 'Soundcheck', documentId: 'pp-doc-a' }
        ]);
    });

    it('sorts a mixed set into all four buckets', () => {
        const plan = planFolderRenames({
            folders: [
                folder(1, 'Soundcheck'),
                folder(2, 'pp-doc-b'),
                folder(3, 'Handgemacht'),
                folder(4, 'Doppelt')
            ],
            protopractices: [
                pp('pp-doc-a', 'Soundcheck'),
                pp('pp-doc-b', 'VR im Unterricht'),
                pp('pp-doc-c', 'Doppelt'),
                pp('pp-doc-d', 'Doppelt')
            ]
        });

        expect(plan.renames).toHaveLength(1);
        expect(plan.alreadyMigrated).toHaveLength(1);
        expect(plan.orphans).toHaveLength(1);
        expect(plan.ambiguous).toHaveLength(1);
    });

    it('answers empty for no folders at all', () => {
        expect(planFolderRenames()).toEqual({
            renames: [],
            alreadyMigrated: [],
            orphans: [],
            ambiguous: []
        });
    });
});
