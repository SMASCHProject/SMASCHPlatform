const fs = require('fs');
const path = require('path');

/**
 * The project's real schemas as `strapi.getModel` hands them out: every api content type, every
 * component, the extended user. Tests that walk responses or queries along the schema use these
 * instead of hand-written shapes, so a schema change reaches them.
 *
 * Models of other plugins are not loaded; a walk stops where `getModel` answers undefined.
 */

const ROOT = path.join(__dirname, '../..');
const readJson = (relativePath) =>
    // Paths are built from the fixed directories below, not from input.
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    JSON.parse(fs.readFileSync(path.join(ROOT, relativePath), 'utf8'));
// eslint-disable-next-line security/detect-non-literal-fs-filename
const listDir = (relativePath) => fs.readdirSync(path.join(ROOT, relativePath));

/** Component uids are `<category>.<file name>`, the same way Strapi derives them. */
const components = () =>
    listDir('src/components').flatMap((category) =>
        listDir(`src/components/${category}`).map((file) => {
            const uid = `${category}.${path.basename(file, '.json')}`;
            return [
                uid,
                { uid, modelType: 'component', ...readJson(`src/components/${category}/${file}`) }
            ];
        })
    );

const contentTypes = () =>
    listDir('src/api').flatMap((api) => {
        const dir = `src/api/${api}/content-types`;
        // eslint-disable-next-line security/detect-non-literal-fs-filename
        if (!fs.existsSync(path.join(ROOT, dir))) {
            return [];
        }
        return listDir(dir).map((contentType) => {
            const uid = `api::${api}.${contentType}`;
            return [
                uid,
                {
                    uid,
                    modelType: 'contentType',
                    ...readJson(`${dir}/${contentType}/schema.json`)
                }
            ];
        });
    });

const MODELS = new Map([
    ...components(),
    ...contentTypes(),
    [
        'plugin::users-permissions.user',
        {
            uid: 'plugin::users-permissions.user',
            modelType: 'contentType',
            ...readJson('src/extensions/users-permissions/content-types/user/schema.json')
        }
    ]
]);

const getModel = (uid) => MODELS.get(uid);

module.exports = { getModel };
