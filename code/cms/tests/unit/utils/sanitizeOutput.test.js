const fs = require('fs');
const path = require('path');

const { sanitize } = require('@strapi/utils');

const { UID } = require('../../../src/features/building-blocks/registry');
const { sanitizeOutput } = require('../../../src/utils/sanitizeOutput');

/**
 * Runs Strapi's real output sanitizer over our real schemas instead of a mock. The other tests
 * only pin that the sanitizer is called; this one fails if a future Strapi version stops
 * traversing private attributes inside dynamic zones and nested components — the path every
 * building-block `author` takes.
 */

const ROOT = path.join(__dirname, '../../..');
const readJson = (relativePath) =>
    // Paths are built from the fixed directories below, not from input.
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    JSON.parse(fs.readFileSync(path.join(ROOT, relativePath), 'utf8'));

/** Component uids are `<category>.<file name>`, the same way Strapi derives them. */
const loadComponents = () => {
    const dir = 'src/components';

    return fs.readdirSync(path.join(ROOT, dir)).flatMap((category) =>
        // eslint-disable-next-line security/detect-non-literal-fs-filename
        fs.readdirSync(path.join(ROOT, dir, category)).map((file) => {
            const uid = `${category}.${path.basename(file, '.json')}`;
            return [
                uid,
                { uid, modelType: 'component', ...readJson(`${dir}/${category}/${file}`) }
            ];
        })
    );
};

const MODELS = new Map([
    ...loadComponents(),
    [
        'api::tab.tab',
        { uid: 'api::tab.tab', ...readJson('src/api/tab/content-types/tab/schema.json') }
    ],
    [
        'plugin::users-permissions.user',
        {
            uid: 'plugin::users-permissions.user',
            ...readJson('src/extensions/users-permissions/content-types/user/schema.json')
        }
    ],
    // Only traversed as relation targets here; a minimal shape is enough.
    ['plugin::upload.file', { uid: 'plugin::upload.file', attributes: { url: { type: 'string' } } }]
]);

const getModel = (uid) => MODELS.get(uid);

const userRow = (id) => ({
    id,
    documentId: `user-${id}`,
    username: `user${id}`,
    firstname: 'Ada',
    lastname: 'Lovelace',
    email: `user${id}@example.org`,
    provider: 'local',
    password: '$2a$10$hash',
    resetPasswordToken: 'reset-token',
    confirmationToken: 'confirmation-token',
    profilePicture: { id: 1, url: '/uploads/ada.png' }
});

const tab = () => ({
    id: 1,
    documentId: 'tab-1',
    content: [
        {
            id: 10,
            __component: UID.POST_BOARD,
            postContainer: [
                {
                    id: 100,
                    postSections: [
                        {
                            id: 1000,
                            posts: [
                                {
                                    id: 10000,
                                    author: userRow(7),
                                    comments: [{ id: 20000, author: userRow(8) }]
                                }
                            ]
                        }
                    ]
                }
            ]
        },
        {
            id: 11,
            __component: UID.POST_IT_BOARD,
            postItContainer: [
                {
                    id: 101,
                    postItSections: [{ id: 1001, post_its: [{ id: 10001, author: userRow(9) }] }]
                }
            ]
        }
    ]
});

const SECRET_KEYS = ['password', 'resetPasswordToken', 'confirmationToken'];

describe('sanitizeOutput against the real schemas', () => {
    beforeEach(() => {
        global.strapi = {
            getModel,
            contentAPI: { sanitize: sanitize.createAPISanitizers({ getModel }) }
        };
    });

    afterEach(() => {
        delete global.strapi;
    });

    it('strips the private user columns from every author inside the dynamic zone', async () => {
        const result = await sanitizeOutput(tab(), 'api::tab.tab');

        const [postBoard, postItBoard] = result.content;
        const post = postBoard.postContainer[0].postSections[0].posts[0];
        const authors = [
            post.author,
            post.comments[0].author,
            postItBoard.postItContainer[0].postItSections[0].post_its[0].author
        ];

        authors.forEach((author) => {
            SECRET_KEYS.forEach((key) => expect(author).not.toHaveProperty(key));
            expect(author).toMatchObject({
                id: expect.any(Number),
                username: expect.any(String),
                firstname: 'Ada',
                lastname: 'Lovelace',
                profilePicture: { id: 1, url: '/uploads/ada.png' }
            });
        });
    });

    it('strips the private columns from a user row', async () => {
        const result = await sanitizeOutput(userRow(7), 'plugin::users-permissions.user');

        SECRET_KEYS.forEach((key) => expect(result).not.toHaveProperty(key));
        expect(result).toMatchObject({ id: 7, username: 'user7', email: 'user7@example.org' });
    });
});
