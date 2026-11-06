const {
    resolveTemplate
} = require('../../../../src/api/protopractic/services/createProtopractice');

const setupStrapi = () => {
    const findOne = jest.fn();
    const documents = jest.fn().mockReturnValue({ findOne });
    global.strapi = { documents, log: { info: jest.fn(), error: jest.fn() } };
    return { documents, findOne };
};

describe('resolveTemplate (createProtopractice)', () => {
    afterEach(() => {
        delete global.strapi;
        jest.clearAllMocks();
    });

    it('loads the template by documentId', async () => {
        const { findOne } = setupStrapi();
        findOne.mockResolvedValue({ documentId: 't1' });

        const tpl = await resolveTemplate({ documentId: 't1' });

        expect(tpl).toEqual({ documentId: 't1' });
        expect(findOne).toHaveBeenCalledWith(expect.objectContaining({ documentId: 't1' }));
    });

    it('passes the template populate on every query', async () => {
        const { findOne } = setupStrapi();
        findOne.mockResolvedValue({ documentId: 't3' });

        await resolveTemplate({ documentId: 't3' });

        expect(findOne.mock.calls[0][0].populate).toContain('tabs');
    });

    // The Document Service defaults to the draft; unpublished edits must not reach new PPs.
    it('reads the published version in every locale', async () => {
        const { findOne } = setupStrapi();
        findOne.mockResolvedValue(null);

        await resolveTemplate({ documentId: 'x' });

        findOne.mock.calls.forEach(([query]) =>
            expect(query).toMatchObject({ status: 'published' })
        );
    });

    // Default locale first, then en, then pl — a template may be authored in one locale only.
    // The first non-null hit wins.
    it('retries default -> en -> pl and returns the first hit', async () => {
        const { findOne } = setupStrapi();
        findOne
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce({ documentId: 'pl-tpl' });

        const tpl = await resolveTemplate({ documentId: 'x' });

        expect(tpl).toEqual({ documentId: 'pl-tpl' });
        expect(findOne).toHaveBeenCalledTimes(3);
        expect(findOne.mock.calls[0][0]).not.toHaveProperty('locale');
        expect(findOne.mock.calls[1][0]).toMatchObject({ documentId: 'x', locale: 'en' });
        expect(findOne.mock.calls[2][0]).toMatchObject({ documentId: 'x', locale: 'pl' });
    });

    it('returns null when every locale misses', async () => {
        const { findOne } = setupStrapi();
        findOne.mockResolvedValue(null);

        await expect(resolveTemplate({ documentId: 'x' })).resolves.toBeNull();
        expect(findOne).toHaveBeenCalledTimes(3);
    });
});
