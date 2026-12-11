const {
    createProtopractice
} = require('../../../../src/api/protopractic/services/createProtopractice');

const ppData = {
    base: { title: 'My PP', schools: [1], members: { set: [] }, owners: [2] },
    groupAccounts: [{ groupname: 'G1', teacherEmail: 't@example.org', password: 'x', school: 1 }],
    template: 'tpl-does-not-exist'
};

const setupStrapi = ({ templateFindOne }) => {
    const add = jest.fn().mockResolvedValue({ id: 99 });
    const plugin = jest.fn().mockReturnValue({ service: jest.fn().mockReturnValue({ add }) });
    const roleFindOne = jest.fn().mockResolvedValue({ id: 3 });
    const query = jest.fn().mockReturnValue({ findOne: roleFindOne });
    const documents = jest.fn().mockReturnValue({ findOne: templateFindOne, create: jest.fn() });

    global.strapi = { plugin, query, documents, log: { info: jest.fn(), error: jest.fn() } };
    return { add };
};

describe('createProtopractice ordering', () => {
    afterEach(() => {
        delete global.strapi;
        jest.clearAllMocks();
    });

    // The template must be resolved before any group accounts are written, otherwise a bad
    // template leaves orphaned pupil-group accounts behind (no protopractice to attach them to).
    it('does not create group accounts when the template cannot be resolved', async () => {
        const templateFindOne = jest.fn().mockResolvedValue(null);
        const { add } = setupStrapi({ templateFindOne });

        await expect(createProtopractice(ppData)).rejects.toThrow('TEMPLATE_NOT_FOUND');

        expect(add).not.toHaveBeenCalled();
    });
});
