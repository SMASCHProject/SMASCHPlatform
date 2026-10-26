const { copyTabToLocales } = require('../../../../src/api/tab/helpers/copyTabToLocales');

const POST_BOARD = 'building-block.bb-post-board';

const mainTab = () => ({
    documentId: 'tab-main',
    locale: 'de',
    identifier: 'tab_intro',
    tabLabel: 'Einstieg',
    subtabsTitle: 'Unterseiten',
    isTeachersOnly: true,
    content: [
        {
            id: 5,
            __component: POST_BOARD,
            blockTitle: 'Board',
            postContainer: [{ id: 10, postSections: [{ id: 20, posts: [] }] }]
        }
    ],
    subtabs: [{ documentId: 'sub-1' }],
    // en existiert schon -> muss uebersprungen werden, pl fehlt -> muss angelegt werden
    localizations: [{ locale: 'en', identifier: 'tab_intro' }]
});

const subTab = () => ({
    documentId: 'sub-1',
    locale: 'de',
    identifier: 'tab_intro_sub',
    tabLabel: 'Detail',
    isTeachersOnly: false,
    content: [{ id: 7, __component: POST_BOARD, postContainer: [{ id: 12, postSections: [] }] }],
    subtabs: [],
    localizations: [] // weder en noch pl -> beide anlegen
});

let update;
let localesFind;
let findMany;

beforeEach(() => {
    update = jest.fn().mockResolvedValue({});
    localesFind = jest.fn().mockResolvedValue([{ code: 'de' }, { code: 'en' }, { code: 'pl' }]);

    findMany = jest.fn().mockImplementation(({ filters }) => {
        const ids = filters.documentId.$in;
        if (ids.includes('tab-main')) return Promise.resolve([mainTab()]);
        if (ids.includes('sub-1')) return Promise.resolve([subTab()]);
        return Promise.resolve([]);
    });

    global.strapi = {
        documents: jest.fn().mockReturnValue({ findMany, update }),
        plugin: jest.fn().mockReturnValue({ service: () => ({ find: localesFind }) }),
        log: { error: jest.fn(), warn: jest.fn(), info: jest.fn() }
    };
});

afterEach(() => {
    jest.clearAllMocks();
    delete global.strapi;
});

describe('copyTabToLocales', () => {
    it('creates only the missing target locales and skips existing ones', async () => {
        const report = await copyTabToLocales({ documentId: 'tab-main', sourceLocale: 'de' });

        // Haupt-Tab: pl neu, en uebersprungen
        expect(report.created).toContain('tab_intro:pl');
        expect(report.skipped).toContain('tab_intro:en');
        expect(report.created).not.toContain('tab_intro:en');

        // Subtab: en und pl neu
        expect(report.created).toContain('tab_intro_sub:en');
        expect(report.created).toContain('tab_intro_sub:pl');
    });

    it('strips blueprint component ids in the created locale content', async () => {
        await copyTabToLocales({ documentId: 'tab-main', sourceLocale: 'de' });

        const plMainCall = update.mock.calls.find(
            ([arg]) => arg.documentId === 'tab-main' && arg.locale === 'pl'
        );
        const [block] = plMainCall[0].data.content;
        expect(block.id).toBeUndefined();
        expect(block.postContainer[0].id).toBeUndefined();
        expect(block.blockTitle).toBe('Board');
    });

    it('carries the localized scalar fields into the new locale', async () => {
        await copyTabToLocales({ documentId: 'tab-main', sourceLocale: 'de' });

        const plMainCall = update.mock.calls.find(
            ([arg]) => arg.documentId === 'tab-main' && arg.locale === 'pl'
        );
        expect(plMainCall[0].data).toEqual(
            expect.objectContaining({
                identifier: 'tab_intro',
                tabLabel: 'Einstieg',
                subtabsTitle: 'Unterseiten',
                isTeachersOnly: true,
                subtabs: { set: ['sub-1'] }
            })
        );
    });

    it('does not touch existing locales (no update call for tab-main/en)', async () => {
        await copyTabToLocales({ documentId: 'tab-main', sourceLocale: 'de' });
        const enMainCall = update.mock.calls.find(
            ([arg]) => arg.documentId === 'tab-main' && arg.locale === 'en'
        );
        expect(enMainCall).toBeUndefined();
    });

    it('records a failed locale and keeps going', async () => {
        update.mockImplementation(({ locale }) => {
            if (locale === 'pl') return Promise.reject(new Error('boom'));
            return Promise.resolve({});
        });
        const report = await copyTabToLocales({ documentId: 'tab-main', sourceLocale: 'de' });
        expect(report.failed).toContain('tab_intro:pl');
        expect(report.created).toContain('tab_intro_sub:en');
    });

    // Regression for the `set: []` bug: subtabs is a non-localized shared relation, so writing an
    // empty set while creating a leaf subtab's locale would detach its children in every locale.
    it('never writes a subtabs relation when creating a subtab locale', async () => {
        await copyTabToLocales({ documentId: 'tab-main', sourceLocale: 'de' });

        const subCalls = update.mock.calls.filter(([arg]) => arg.documentId === 'sub-1');
        expect(subCalls).toHaveLength(2); // en + pl
        for (const [arg] of subCalls) {
            expect(arg.data).not.toHaveProperty('subtabs');
        }
    });

    it('handles a tab without subtabs (no second fetch, no subtabs relation)', async () => {
        findMany.mockImplementation(({ filters }) => {
            if (filters.documentId.$in.includes('tab-main')) {
                return Promise.resolve([{ ...mainTab(), subtabs: [], localizations: [] }]);
            }
            return Promise.resolve([]);
        });

        const report = await copyTabToLocales({ documentId: 'tab-main', sourceLocale: 'de' });

        expect(report.created).toEqual(
            expect.arrayContaining(['tab_intro:en', 'tab_intro:pl'])
        );
        // findMany called once (main tab only), never for subtabs.
        expect(findMany).toHaveBeenCalledTimes(1);
        for (const [arg] of update.mock.calls) {
            expect(arg.data).not.toHaveProperty('subtabs');
        }
    });

    it('skips everything and writes nothing when all target locales already exist', async () => {
        findMany.mockImplementation(({ filters }) => {
            if (filters.documentId.$in.includes('tab-main')) {
                return Promise.resolve([
                    {
                        ...mainTab(),
                        subtabs: [],
                        localizations: [{ locale: 'en' }, { locale: 'pl' }]
                    }
                ]);
            }
            return Promise.resolve([]);
        });

        const report = await copyTabToLocales({ documentId: 'tab-main', sourceLocale: 'de' });

        expect(report.created).toEqual([]);
        expect(report.skipped).toEqual(expect.arrayContaining(['tab_intro:en', 'tab_intro:pl']));
        expect(update).not.toHaveBeenCalled();
    });

    it('throws when the source tab does not exist in the source locale', async () => {
        findMany.mockResolvedValue([]);

        await expect(
            copyTabToLocales({ documentId: 'missing', sourceLocale: 'de' })
        ).rejects.toThrow('TAB_NOT_FOUND_missing_de');
        expect(update).not.toHaveBeenCalled();
    });

    // A malformed block throws in blueprintOf (UNKNOWN_BLOCK). That fails identically for every
    // target locale of the tab, so the tab is recorded as failed and skipped -- the run continues
    // for the other tabs rather than aborting.
    it('records a tab whose blueprint throws as failed and continues with the others', async () => {
        findMany.mockImplementation(({ filters }) => {
            if (filters.documentId.$in.includes('tab-main')) {
                return Promise.resolve([
                    {
                        ...mainTab(),
                        localizations: [],
                        content: [{ id: 9, __component: 'building-block.bb-does-not-exist' }]
                    }
                ]);
            }
            if (filters.documentId.$in.includes('sub-1')) return Promise.resolve([subTab()]);
            return Promise.resolve([]);
        });

        const report = await copyTabToLocales({ documentId: 'tab-main', sourceLocale: 'de' });

        expect(report.failed).toEqual(expect.arrayContaining(['tab_intro:en', 'tab_intro:pl']));
        // The healthy subtab is still processed.
        expect(report.created).toEqual(
            expect.arrayContaining(['tab_intro_sub:en', 'tab_intro_sub:pl'])
        );
        // No main-tab write happened.
        const mainWrites = update.mock.calls.filter(([arg]) => arg.documentId === 'tab-main');
        expect(mainWrites).toEqual([]);
    });
});
