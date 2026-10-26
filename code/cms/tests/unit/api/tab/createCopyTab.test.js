const { createTabCopy } = require('../../../../src/api/tab/helpers/createCopyTab');

const POST_BOARD = 'building-block.bb-post-board';

/** A template tab with two locales and one post board. */
const templateTab = () => ({
    documentId: 'template-tab',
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
            postContainer: [
                {
                    id: 10,
                    postSections: [{ id: 20, sectionTitle: 'S1', posts: [] }]
                }
            ]
        }
    ],
    localizations: [
        {
            locale: 'en',
            identifier: 'tab_intro',
            tabLabel: 'Introduction',
            subtabsTitle: 'Subpages',
            isTeachersOnly: true,
            content: [
                {
                    id: 6,
                    __component: POST_BOARD,
                    blockTitle: 'Board',
                    postContainer: [{ id: 11, postSections: [{ id: 21, posts: [] }] }]
                }
            ]
        }
    ]
});

let create;
let update;

beforeEach(() => {
    create = jest.fn().mockResolvedValue({ documentId: 'new-tab' });
    update = jest.fn().mockResolvedValue({});
    global.strapi = {
        documents: jest.fn().mockReturnValue({ create, update }),
        log: { error: jest.fn(), warn: jest.fn(), info: jest.fn() }
    };
});

afterEach(() => {
    jest.clearAllMocks();
    delete global.strapi;
});

describe('createTabCopy', () => {
    // The reason for this test: getLocalizedTabData did not copy isTeachersOnly. Only the main
    // locale kept the flag, every localization fell back to the schema default of false — a
    // teachers-only tab was visible to pupil groups in every other language.
    it('copies isTeachersOnly into the main locale and every localization', async () => {
        await createTabCopy(templateTab(), [], 'PP Titel');

        expect(create).toHaveBeenCalledWith(
            expect.objectContaining({ data: expect.objectContaining({ isTeachersOnly: true }) })
        );
        expect(update).toHaveBeenCalledWith(
            expect.objectContaining({
                locale: 'en',
                data: expect.objectContaining({ isTeachersOnly: true })
            })
        );
    });

    it('gives every locale the same unique identifier', async () => {
        await createTabCopy(templateTab(), [], 'PP Titel');

        const created = create.mock.calls[0][0].data.identifier;
        const localized = update.mock.calls[0][0].data.identifier;

        expect(created).toMatch(/^PP Titel_tab_intro_.{3}$/);
        expect(localized).toBe(created);
    });

    it('strips the blueprint component ids, in every locale', async () => {
        await createTabCopy(templateTab(), [], 'PP Titel');

        for (const content of [
            create.mock.calls[0][0].data.content,
            update.mock.calls[0][0].data.content
        ]) {
            const [block] = content;

            expect(block.id).toBeUndefined();
            expect(block.postContainer[0].id).toBeUndefined();
            expect(block.postContainer[0].postSections[0].id).toBeUndefined();
            expect(block.blockTitle).toBe('Board');
        }
    });

    it('derives isTogether from the number of containers', async () => {
        await createTabCopy(templateTab(), [], 'PP Titel');

        expect(create.mock.calls[0][0].data.content[0].isTogether).toBe(true);
    });

    it('sets the given subtabs in every locale', async () => {
        await createTabCopy(templateTab(), ['sub-1', 'sub-2'], 'PP Titel');

        expect(create.mock.calls[0][0].data.subtabs).toEqual({ set: ['sub-1', 'sub-2'] });
        expect(update.mock.calls[0][0].data.subtabs).toEqual({ set: ['sub-1', 'sub-2'] });
    });

    it('waits for the localizations before returning the tab', async () => {
        let localizationDone = false;
        update.mockImplementation(async () => {
            await Promise.resolve();
            localizationDone = true;
        });

        await createTabCopy(templateTab(), [], 'PP Titel');

        expect(localizationDone).toBe(true);
    });

    // The caller (createProtopractice) destructures the result; a null has to arrive there rather
    // than passing as a half-created tab.
    it('returns null and logs through strapi.log when creating fails', async () => {
        create.mockRejectedValue(new Error('unique constraint'));

        await expect(createTabCopy(templateTab(), [], 'PP Titel')).resolves.toBeNull();
        expect(global.strapi.log.error).toHaveBeenCalledWith(
            expect.stringContaining('unique constraint')
        );
    });
});
